import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('dist');
const base = (process.env.PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');
async function files(folder) {
    const entries = await readdir(folder, { withFileTypes: true });
    return (await Promise.all(entries.map(entry => entry.isDirectory() ? files(path.join(folder, entry.name)) : path.join(folder, entry.name)))).flat();
}
const pages = (await files(root)).filter(file => file.endsWith('.html'));
let checked = 0;
for (const file of pages) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(/\b(?:href="|src="|content="0;url=)([^"]+)"/g)) {
        const value = match[1].replaceAll('&amp;', '&');
        if (/^(?:https?:|mailto:|data:|#)/.test(value)) continue;
        const url = new URL(value, `https://local.invalid${base}/${path.relative(root, file).replace(/index\.html$/, '')}`);
        assert.ok(url.pathname.startsWith(`${base}/`), `Link escapes deployment path: ${value} in ${path.relative(root, file)}`);
        const target = path.join(root, decodeURIComponent(url.pathname.slice(base.length)));
        let info;
        try { info = await stat(target); } catch { throw new Error(`Missing resource ${value} in ${path.relative(root, file)}`); }
        if (info.isDirectory()) await stat(path.join(target, 'index.html'));
        if (url.hash && (info.isDirectory() || target.endsWith('.html'))) {
            const content = await readFile(info.isDirectory() ? path.join(target, 'index.html') : target, 'utf8');
            assert.ok(content.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `Missing anchor ${value}`);
        }
        checked++;
    }
}
for (const lang of ['zh', 'en']) {
    for (const page of ['', 'guide/', 'devices/', 'devices/xiaomi-2-pro/', 'source/']) {
        await stat(path.join(root, lang, page, 'index.html'));
    }
}
for (const lang of ['zh', 'en']) {
    const home = await readFile(path.join(root, lang, 'index.html'), 'utf8');
    assert.ok(home.includes(`src="${base}/images/virtual-remote-silver.png"`), 'Homepage must use the product render');
    assert.ok(!home.includes('data-remote-demo') && !home.includes('demo-feedback') && !/<button\b/.test(home), 'Remote is static in this delivery');
}
console.log(`Static site: ${pages.length} HTML pages, ${checked} local links/assets valid; bilingual routes complete.`);
