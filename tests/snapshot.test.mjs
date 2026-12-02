import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readVerifiedSnapshot } from '../scripts/check-snapshot.mjs';

const publicHub = fileURLToPath(new URL('../public/hub', import.meta.url));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

test('standalone snapshot has bilingual device content and intact downloadable packages', async () => {
    await readVerifiedSnapshot(publicHub);
});

test('the unversioned Xiaomi download retains the digest in the published 0.0.2 catalog', async () => {
    const bytes = await readFile(path.join(publicHub, 'packages/xiaomi-2-pro.zip'));
    assert.equal(sha256(bytes), '75173fe4e53f82a977418fdd929d449dac0b1474c06fafcb893184ff24ae6426');
});

test('the Xiaomi guide reflects setup permissions and microphone requirements', async t => {
    const snapshot = JSON.parse(await readFile(path.join(publicHub, 'catalog.json'), 'utf8'));
    const xiaomi = snapshot.models.find(model => model.id === 'xiaomi-2-pro');
    if (!xiaomi) {
        t.skip('This snapshot does not include Xiaomi 2 Pro');
        return;
    }
    for (const [lang, accessibility, monitoring, condition] of [
        ['en', 'Accessibility', 'Input Monitoring', /\b(?:if|when)\b/i],
        ['zh', '辅助功能', '输入监控', /如果|仅当|若/],
    ]) {
        const instructions = xiaomi.setup[lang].join(' ');
        const start = instructions.indexOf(accessibility);
        const end = instructions.indexOf(monitoring);
        assert.ok(start >= 0 && end > start, `Expected Accessibility before Input Monitoring in ${lang}`);
        assert.match(instructions.slice(start, end), condition, `Expected conditional Input Monitoring in ${lang}`);
    }
    const microphone = xiaomi.capabilities?.find(capability => capability.id === 'microphone');
    assert.equal(microphone?.supportedSince, '0.0.2');
    for (const [lang, bluetooth, physicalButton] of [['en', 'Bluetooth', 'physical voice button'], ['zh', '蓝牙', '实体语音键']]) {
        assert.ok(microphone.status[lang].includes(microphone.supportedSince));
        for (const requirement of [bluetooth, 'BlackHole 2ch', physicalButton]) {
            assert.ok(microphone.description[lang].includes(requirement));
        }
    }
});

test('multiple model releases support versioned and legacy paths and verify every package', async t => {
    const root = await mkdtemp(path.join(tmpdir(), 'remote-site-snapshot-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const catalog = {
        formatVersion: 2,
        id: 'infinite-remote-official',
        name: { zh: '测试资源库', en: 'Test catalog' },
        models: [],
    };
    const preview = Buffer.from('89504e470d0a1a0a', 'hex');
    const inputHash = sha256('{}');
    await mkdir(path.join(root, 'packages'));
    for (const [id, release, versioned] of [['remote-a', '0.7.0', true], ['remote-b', '2.0.12', false]]) {
        const name = { zh: `${id} 型号`, en: `${id} remote` };
        const instructions = { zh: ['按说明配对'], en: ['Pair the remote'] };
        const previewPath = `assets/${id}/${versioned ? `${release}/` : ''}front.png`;
        const packagePath = `packages/${id}${versioned ? `-${release}` : ''}.zip`;
        const zipBytes = Buffer.from(`Fixture bytes for ${id}`);
        catalog.models.push({
            id,
            release,
            name,
            summary: name,
            setup: instructions,
            limitations: instructions,
            preview: previewPath,
            package: packagePath,
            packageSHA256: sha256(zipBytes),
            sourceSHA256: {
                'manifest.json': inputHash,
                'layout.json': inputHash,
                'inputs.json': inputHash,
                'remote-preview.png': sha256(preview),
            },
        });
        await mkdir(path.join(root, path.dirname(previewPath)), { recursive: true });
        await writeFile(path.join(root, previewPath), preview);
        await writeFile(path.join(root, packagePath), zipBytes);
    }
    await writeFile(path.join(root, 'catalog.json'), JSON.stringify(catalog));
    assert.deepEqual(await readVerifiedSnapshot(root), catalog);

    await writeFile(path.join(root, catalog.models[1].package), 'mismatching bytes');
    await assert.rejects(readVerifiedSnapshot(root), /Package checksum mismatch for remote-b/);
});
