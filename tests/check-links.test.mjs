import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkPageLinks } from '../scripts/check-links.mjs';

test('checks skip links and table of contents links against the current page', async t => {
    const root = await mkdtemp(path.join(tmpdir(), 'remote-site-links-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const guide = path.join(root, 'zh/guide');
    await mkdir(guide, { recursive: true });
    const file = path.join(guide, 'index.html');
    const base = '/infinite-remote-website';
    const page = '<a href="#main">Skip</a><a href="#%E9%85%8D%E5%AF%B9">Pairing</a>'
        + '<main id="main"><section id="配对">Pair the remote</section></main>';
    await writeFile(file, page);
    assert.equal(await checkPageLinks(file, root, base), 2);

    await writeFile(file, page.replace('id="main"', 'data-id="main"'));
    await assert.rejects(checkPageLinks(file, root, base), /Missing anchor #main in zh\/guide\/index\.html/);

    await writeFile(file, page.replace('id="配对"', 'id="old-pairing"'));
    await assert.rejects(checkPageLinks(file, root, base), /Missing anchor #%E9%85%8D%E5%AF%B9 in zh\/guide\/index\.html/);
});

test('checks links to anchors in other directory-index pages', async t => {
    const root = await mkdtemp(path.join(tmpdir(), 'remote-site-links-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const target = path.join(root, 'devices', 'index.html');
    await mkdir(path.dirname(target));
    const page = path.join(root, 'index.html');
    await writeFile(page, '<a href="/project/devices/#test">Test</a>');
    await writeFile(target, '<section id="test">Devices</section>');
    assert.equal(await checkPageLinks(page, root, '/project'), 1);

    await writeFile(target, '<section id="old-test">Devices</section>');
    await assert.rejects(checkPageLinks(page, root, '/project'), /Missing anchor \/project\/devices\/#test in index\.html/);
});
