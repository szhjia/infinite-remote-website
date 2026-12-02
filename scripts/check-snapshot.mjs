import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { languages } from '../src/lib/i18n.ts';

const idPattern = /^[a-z0-9][a-z0-9-]{0,62}$/;
const releasePattern = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/;
const sha256Pattern = /^[a-f0-9]{64}$/;

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const hasText = value => typeof value === 'string' && value.trim().length > 0;

export async function readVerifiedSnapshot(root) {
    const snapshot = JSON.parse(await readFile(path.join(root, 'catalog.json'), 'utf8'));
    assert.equal(snapshot.formatVersion, 2);
    assert.equal(snapshot.id, 'infinite-remote-official');
    assert.ok(languages.every(lang => hasText(snapshot.name?.[lang])), 'Missing bilingual catalog name');
    assert.ok(Array.isArray(snapshot.models) && snapshot.models.length > 0, 'Missing model entries');
    const ids = new Set();
    for (const model of snapshot.models) {
        const { id, release, preview, package: packagePath, brand, sourceSHA256 } = model;
        assert.ok(typeof id === 'string' && idPattern.test(id) && !ids.has(id), `Invalid or duplicate model ID: ${id}`);
        ids.add(id);
        assert.ok(typeof release === 'string' && releasePattern.test(release)
            && release.split('.').every(part => Number(part) <= 0xffffffff), `Invalid release for ${id}`);

        for (const lang of languages) {
            for (const field of ['name', 'summary']) {
                assert.ok(hasText(model[field]?.[lang]), `Missing ${lang} ${field} for ${id}`);
            }
            for (const field of ['setup', 'limitations']) {
                const lines = model[field]?.[lang];
                assert.ok(Array.isArray(lines) && lines.length > 0 && lines.every(hasText), `Missing ${lang} ${field} for ${id}`);
            }
        }

        assert.ok([`packages/${id}-${release}.zip`, `packages/${id}.zip`].includes(packagePath),
            `Invalid package path for ${id}: ${packagePath}`);
        const zip = await readFile(path.join(root, packagePath));
        assert.equal(sha256(zip), model.packageSHA256, `Package checksum mismatch for ${id}`);
        for (const file of ['manifest.json', 'layout.json', 'inputs.json']) {
            assert.match(sourceSHA256?.[file] ?? '', sha256Pattern, `Missing source checksum for ${id}/${file}`);
        }
        const sourceHashes = Object.values(sourceSHA256);
        assert.ok(sourceHashes.every(hash => typeof hash === 'string' && sha256Pattern.test(hash)), `Invalid source checksum for ${id}`);
        const images = [[preview, 'front.png']];
        if (brand?.logo != null) images.push([brand.logo, 'brand.png']);
        for (const [image, filename] of images) {
            assert.ok([`assets/${id}/${release}/${filename}`, `assets/${id}/${filename}`].includes(image),
                `Invalid artwork path for ${id}: ${image}`);
            const png = await readFile(path.join(root, image));
            assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Not a PNG: ${image}`);
            assert.ok(sourceHashes.includes(sha256(png)), `Artwork checksum mismatch for ${id}/${filename}`);
        }
    }
    return snapshot;
}
