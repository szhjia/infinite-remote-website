import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export async function checkPageLinks(file, root, base) {
    const html = await readFile(file, 'utf8');
    const relative = path.relative(root, file);
    const pageURL = `https://local.invalid${base}/${relative.replace(/(^|\/)index\.html$/, '$1')}`;
    let checked = 0;
    for (const match of html.matchAll(/\b(?:href="|src="|content="0;url=)([^"]+)"/g)) {
        const value = match[1].replaceAll('&amp;', '&');
        if (/^(?:https?:|mailto:|data:)/.test(value)) continue;
        const url = new URL(value, pageURL);
        assert.ok(url.pathname.startsWith(`${base}/`), `Link escapes deployment path: ${value} in ${relative}`);
        const target = path.join(root, decodeURIComponent(url.pathname.slice(base.length)));
        let info;
        try {
            info = await stat(target);
        } catch {
            throw new Error(`Missing resource ${value} in ${relative}`);
        }
        const targetFile = info.isDirectory() ? path.join(target, 'index.html') : target;
        if (info.isDirectory()) await stat(targetFile);
        if (url.hash && targetFile.endsWith('.html')) {
            const content = targetFile === file ? html : await readFile(targetFile, 'utf8');
            const id = decodeURIComponent(url.hash.slice(1));
            const anchors = content.matchAll(/\sid="([^"]*)"/g);
            assert.ok([...anchors].some(([, anchor]) => anchor.replaceAll('&amp;', '&') === id),
                `Missing anchor ${value} in ${relative}`);
        }
        checked++;
    }
    return checked;
}
