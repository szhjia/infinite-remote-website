import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

test('standalone snapshot has bilingual device content and intact downloadable packages', async () => {
    const catalog = JSON.parse(await readFile(new URL('../public/hub/catalog.json', import.meta.url), 'utf8'));
    assert.equal(catalog.formatVersion, 2);
    assert.equal(catalog.id, "infinite-remote-official");
    assert.ok(catalog.name.en && catalog.name.zh);
    assert.equal(catalog.models.length, 1);
    for (const model of catalog.models) {
        assert.equal(model.id, 'xiaomi-2-pro');
        assert.equal(model.release, '0.0.3');
        assert.equal(model.brand.id, 'xiaomi');
        const microphone = model.capabilities.find(capability => capability.id === 'microphone');
        assert.equal(microphone.supportedSince, '0.0.2');
        for (const [lang, bluetooth, physicalButton] of [['en', 'Bluetooth', 'physical voice button'], ['zh', '蓝牙', '实体语音键']]) {
            assert.ok(microphone.status[lang].includes(microphone.supportedSince));
            for (const requirement of [bluetooth, 'BlackHole 2ch', physicalButton]) {
                assert.ok(microphone.description[lang].includes(requirement));
            }
        }
        assert.ok(model.brand.name.en && model.brand.name.zh);
        for (const asset of [model.preview, model.brand.logo]) {
            assert.match(asset, /^assets\/[a-z0-9-]+\/[a-z0-9.-]+\.png$/);
            const png = await readFile(new URL(`../public/hub/${asset}`, import.meta.url));
            assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        }
        for (const lang of ['zh', 'en']) {
            assert.ok(model.name[lang]);
            assert.ok(model.summary[lang]);
            assert.ok(model.setup[lang].length >= 3);
            assert.ok(model.limitations[lang].length >= 3);
        }
        assert.match(model.package, /^packages\/[a-z0-9-]+\.zip$/);
        const zip = await readFile(new URL(`../public/hub/${model.package}`, import.meta.url));
        assert.equal(createHash('sha256').update(zip).digest('hex'), model.packageSHA256);
        for (const file of ['manifest.json', 'layout.json', 'inputs.json', 'front.png', 'brand.png']) {
            assert.match(model.sourceSHA256[file], /^[a-f0-9]{64}$/);
        }
    }
});
