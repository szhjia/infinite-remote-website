import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('the public appcast is signed by the key embedded in Infinite Remote', () => {
    const appcast = readFileSync(new URL('../public/appcast.xml', import.meta.url));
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
