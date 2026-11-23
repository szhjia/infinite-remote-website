import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPublishedBuild, checkSiteRelease, latestAppcastRelease, readSignedRelease } from '../scripts/check-appcast.mjs';

const feedPath = fileURLToPath(new URL('../public/appcast.xml', import.meta.url));
const appcast = readFileSync(feedPath);

test('the public appcast is signed by the key embedded in Infinite Remote', () => {
    const signatureStart = appcast.lastIndexOf('<!-- sparkle-signatures:');
    assert.ok(signatureStart > 0, 'Sparkle signature is missing');
    const signatureBlock = appcast.subarray(signatureStart).toString();
    const signature = /^<!-- sparkle-signatures:\nedSignature: (\S+)\nlength: (\d+)\n-->\n?$/.exec(signatureBlock);
    assert.ok(signature, 'Sparkle signature has invalid metadata');
    assert.equal(signatureStart, Number(signature[2]), 'signed byte count differs');

    // This is the public trust anchor in app/scripts/Info.plist, kept here for independent Pages CI.
    const publicKey = createPublicKey({
        format: 'jwk',
        key: {
            kty: 'OKP', crv: 'Ed25519',
            x: Buffer.from('3DiGOXFY+irXy0mLKIdhP2l+25MvtqSM06k7wZiRc/s=', 'base64').toString('base64url')
        }
    });
    assert.ok(verify(null, appcast.subarray(0, signatureStart), publicKey, Buffer.from(signature[1], 'base64')));
});

test('website version, build and download links match the latest signed item', () => {
    const release = readSignedRelease(appcast);
    checkSiteRelease(release);
    for (const field of ['appVersion', 'appBuild', 'dmgURL', 'releaseURL']) {
        assert.throws(() => checkSiteRelease({ ...release, [field]: 'different' }), /Website release differs/, field);
    }
});

test('signature verification rejects changed bytes, absent signatures and wrong lengths', () => {
    const changed = Buffer.from(appcast);
    changed[0] ^= 1;
    assert.throws(() => readSignedRelease(changed), /feed signature is invalid/);
    const end = appcast.lastIndexOf('<!-- sparkle-signatures:');
    assert.throws(() => readSignedRelease(appcast.subarray(0, end)), /signature is missing/);
    const wrongLength = Buffer.from(appcast.toString().replace(/\nlength: \d+\n-->\s*$/, '\nlength: 0\n-->'));
    assert.throws(() => readSignedRelease(wrongLength), /signed byte count differs/);
});

test('the latest item wins regardless of feed order, release-note text and nested delta enclosures', () => {
    // Exercise XML selection separately from verification of the real signed bytes above.
    const enclosureSignature = Buffer.alloc(64).toString('base64');
    const item = build => `<item>
        <s:version>${build}</s:version><s:shortVersionString>1.0.0</s:shortVersionString>
        <link>https://example.invalid/release</link>
        <description><![CDATA[<s:version>99</s:version>]]></description>
        <s:deltas><enclosure url="delta"/></s:deltas>
        <enclosure url="https://example.invalid/${build}.dmg" s:edSignature="${enclosureSignature}"/>
    </item>`;
    const feed = items => `<rss xmlns:s="http://www.andymatuschak.org/xml-namespaces/sparkle"><channel>${items.join('')}</channel></rss>`;
    for (const builds of [['9', '10.12.1', '10.2'], ['10.12.1', '10.2', '9']]) {
        assert.deepEqual(latestAppcastRelease(feed(builds.map(item))), {
            appVersion: 'v1.0.0', appBuild: '10.12.1',
            releaseURL: 'https://example.invalid/release', dmgURL: 'https://example.invalid/10.12.1.dmg'
        });
    }
    assert.throws(() => latestAppcastRelease(feed([])), /no release items/);
    assert.throws(() => latestAppcastRelease(feed([item('unknown')])), /Invalid Sparkle build number/);
    assert.throws(() => latestAppcastRelease(feed([item('10')]).replace(enclosureSignature, '')), /DMG signature/);
});

test('deployment allows unchanged or newer builds and rejects numeric rollbacks', () => {
    const compare = (candidate, published) => checkPublishedBuild({ appBuild: candidate }, { appBuild: published });
    compare('10', '9');
    compare('10', '10.0.0');
    compare('10.12', '10.2.4');
    assert.throws(() => compare('9', '10'), /Cannot deploy Sparkle build 9 over published build 10/);
    assert.throws(() => compare('10.2', '10.12.1'), /Cannot deploy/);
});

test('the deployment command verifies both signed files before allowing deployment', () => {
    const script = fileURLToPath(new URL('../scripts/check-appcast.mjs', import.meta.url));
    const run = (candidate, published) => spawnSync(process.execPath, [script, candidate, published], { encoding: 'utf8' });
    const unchanged = run(feedPath, feedPath);
    assert.equal(unchanged.status, 0, unchanged.stderr);
    assert.match(unchanged.stdout, /Verified signed appcasts/);
    for (const inputs of [[script, feedPath], [feedPath, script]]) {
        const invalid = run(...inputs);
        assert.notEqual(invalid.status, 0);
        assert.match(invalid.stderr, /Sparkle feed signature/);
    }
});
