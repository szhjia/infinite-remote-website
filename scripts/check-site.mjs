import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { checkSiteRelease, readSignedRelease } from './check-appcast.mjs';
import { checkPageLinks } from './check-links.mjs';
import { readVerifiedSnapshot } from './check-snapshot.mjs';
import { copy, languages } from '../src/lib/i18n.ts';

const root = path.resolve('dist');
const base = (process.env.PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');
const appcast = await readFile(path.join(root, 'appcast.xml'));
assert.ok(appcast.equals(await readFile(new URL('../public/appcast.xml', import.meta.url))), 'Build changed the signed appcast bytes');
const release = readSignedRelease(appcast);
checkSiteRelease(release);
const snapshot = await readVerifiedSnapshot(path.join(root, 'hub'));
async function files(folder) {
    const entries = await readdir(folder, { withFileTypes: true });
    return (await Promise.all(entries.map(entry => entry.isDirectory() ? files(path.join(folder, entry.name)) : path.join(folder, entry.name)))).flat();
}
const pages = (await files(root)).filter(file => file.endsWith('.html'));
let checked = 0;
for (const file of pages) {
    checked += await checkPageLinks(file, root, base);
}
for (const lang of languages) {
    const home = await readFile(path.join(root, lang, 'index.html'), 'utf8');
    assert.ok(home.includes(`src="${base}/images/virtual-remote-silver.png"`), 'Homepage must use the product render');
    assert.ok(!home.includes('data-remote-demo') && !home.includes('demo-feedback') && !/<button\b/.test(home), 'Remote is static in this delivery');
    const guide = await readFile(path.join(root, lang, 'guide/index.html'), 'utf8');
    const source = await readFile(path.join(root, lang, 'source/index.html'), 'utf8');
    for (const html of [home, guide, source]) {
        assert.ok(html.includes(`href="${release.dmgURL}"`), `Missing signed DMG link on the ${lang} site`);
    }
    assert.ok(source.includes(`href="${release.releaseURL}"`), `Missing signed release link on the ${lang} source page`);
    assert.ok(source.includes(copy[lang].releaseSigning), `Missing public DMG signing notice on the ${lang} source page`);

    const deviceList = await readFile(path.join(root, lang, 'devices/index.html'), 'utf8');
    for (const model of snapshot.models) {
        const route = `devices/${model.id}`;
        const detail = await readFile(path.join(root, lang, route, 'index.html'), 'utf8');
        assert.ok(deviceList.includes(`href="${base}/${lang}/${route}/"`), `Missing ${lang}/${route} link`);
        assert.ok(detail.includes(`href="${base}/hub/${model.package}"`), `Missing package link on ${lang}/${route}`);
        assert.ok(detail.includes(model.packageSHA256), `Missing package checksum on ${lang}/${route}`);
    }
}
const xiaomi = snapshot.models.find(model => model.id === 'xiaomi-2-pro');
const microphone = xiaomi?.capabilities?.find(capability => capability.id === 'microphone');
if (microphone) {
    for (const lang of languages) {
        for (const page of ['guide', `devices/${xiaomi.id}`]) {
            const html = await readFile(path.join(root, lang, page, 'index.html'), 'utf8');
            const text = html.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
            assert.ok(text.includes(microphone.description[lang] ?? microphone.description.en),
                `Missing model microphone guidance in ${lang}/${page}`);
        }
    }
}
console.log(`Static site: ${pages.length} HTML pages, ${checked} local links/assets valid; bilingual routes complete.`);
