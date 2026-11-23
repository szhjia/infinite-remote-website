import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import sax from 'sax';
import { appBuild, appVersion, dmgURL, releaseURL } from '../src/lib/release.ts';

// Public trust anchor from the app's Info.plist, also available in a standalone Pages checkout.
const publicKey = createPublicKey({
    format: 'jwk',
    key: {
        kty: 'OKP', crv: 'Ed25519',
        x: Buffer.from('3DiGOXFY+irXy0mLKIdhP2l+25MvtqSM06k7wZiRc/s=', 'base64').toString('base64url')
    }
});
const sparkle = 'http://www.andymatuschak.org/xml-namespaces/sparkle';

function signedXML(bytes) {
    const end = bytes.lastIndexOf('<!-- sparkle-signatures:');
    assert.ok(end > 0, 'Sparkle feed signature is missing');
    const signature = /^<!-- sparkle-signatures:\nedSignature: (\S+)\nlength: (\d+)\n-->\n?$/.exec(bytes.subarray(end).toString());
    assert.ok(signature, 'Sparkle feed signature metadata is invalid');
    assert.equal(end, Number(signature[2]), 'Sparkle signed byte count differs');
    const xml = bytes.subarray(0, end);
    assert.ok(verify(null, xml, publicKey, Buffer.from(signature[1], 'base64')), 'Sparkle feed signature is invalid');
    return xml.toString('utf8');
}

function xmlDocument(xml) {
    const document = { children: [], text: '' };
    const stack = [document];
    const parser = sax.parser(true, { xmlns: true, strictEntities: true });
    parser.onopentag = ({ local, uri, attributes }) => {
        const element = { local, uri, attributes, children: [], text: '' };
        stack.at(-1).children.push(element);
        stack.push(element);
    };
    parser.ontext = parser.oncdata = text => { stack.at(-1).text += text; };
    parser.onclosetag = () => { stack.pop(); };
    parser.write(xml).close();
    return document;
}

function child(parent, name, namespace = '') {
    const matches = parent.children.filter(node => node.local === name && node.uri === namespace);
    assert.equal(matches.length, 1, `Expected one <${name}> under <${parent.local ?? 'document'}>`);
    return matches[0];
}

function compareBuilds(left, right) {
    // The release tooling accepts up to three numeric CFBundleVersion components.
    const a = left.split('.');
    const b = right.split('.');
    for (let i = 0; i < 3; i++) {
        const x = BigInt(a[i] ?? '0');
        const y = BigInt(b[i] ?? '0');
        if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
}

export function latestAppcastRelease(xml) {
    const channel = child(child(xmlDocument(xml), 'rss'), 'channel');
    const releases = channel.children.filter(node => node.local === 'item' && node.uri === '').map(item => {
        const build = child(item, 'version', sparkle).text.trim();
        assert.match(build, /^\d+(?:\.\d+){0,2}$/, 'Invalid Sparkle build number');
        return { build, item };
    });
    assert.ok(releases.length, 'Sparkle feed has no release items');
    releases.sort((a, b) => compareBuilds(b.build, a.build));
    const { build, item } = releases[0];
    const enclosure = child(item, 'enclosure');
    const signature = Object.values(enclosure.attributes).find(attr => attr.local === 'edSignature' && attr.uri === sparkle);
    assert.equal(Buffer.from(signature?.value ?? '', 'base64').length, 64, 'Missing or invalid DMG signature');
    return {
        appBuild: build,
        appVersion: `v${child(item, 'shortVersionString', sparkle).text.trim()}`,
        releaseURL: child(item, 'link').text.trim(),
        dmgURL: enclosure.attributes.url?.value
    };
}

export function readSignedRelease(bytes) {
    return latestAppcastRelease(signedXML(bytes));
}

export function checkSiteRelease(release) {
    assert.deepEqual(release, { appBuild, appVersion, releaseURL, dmgURL }, 'Website release differs from the latest signed appcast item');
}

export function checkPublishedBuild(candidate, published) {
    assert.ok(compareBuilds(candidate.appBuild, published.appBuild) >= 0,
        `Cannot deploy Sparkle build ${candidate.appBuild} over published build ${published.appBuild}`);
}

if (import.meta.main) {
    const [candidatePath, publishedPath] = process.argv.slice(2);
    assert.ok(candidatePath && publishedPath, 'Usage: node scripts/check-appcast.mjs CANDIDATE.xml PUBLISHED.xml');
    const candidate = readSignedRelease(await readFile(candidatePath));
    const published = readSignedRelease(await readFile(publishedPath));
    checkSiteRelease(candidate);
    checkPublishedBuild(candidate, published);
    console.log(`Verified signed appcasts: candidate build ${candidate.appBuild}, published build ${published.appBuild}.`);
}
