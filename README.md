# Infinite Remote Website

[中文版本](README.zh-CN.md)

The bilingual Chinese and English static website for Infinite Remote, built with Astro, TypeScript, and native CSS. It requires Node.js 22.23.4 or later and npm 9.6.5 or later. No backend, account system, React, or sibling checkout is required.

The GitHub repository is `szhjia/infinite-remote-website`. The public site is hosted on [GitHub Pages](https://szhjia.github.io/infinite-remote-website/).

## Develop and Verify

```sh
npm ci
npm run check
npm test
npm run build
npm run dev
```

The development entry point defaults to `http://127.0.0.1:4321/zh/`. To preview the static production build on port 4323:

```sh
npm run preview -- --host 127.0.0.1 --port 4323
```

The build checks bilingual routes, assets, internal links, anchors, and the static hero contract.

For an app release, update the version and build in `src/lib/release.ts` and copy the signed Sparkle feed into `public/appcast.xml` byte for byte. The offline build verifies the feed signature and checks the version, build, release link and DMG URL against the website. Immediately before deployment, Pages fetches and verifies the currently published feed. Deployment requires the website build number to be at least the highest published Sparkle build.

## Current Visual Scope

The homepage intentionally prioritizes a static reconstruction of the second reference design, with copy on the left and the product on the right. See [design/notes.md](design/notes.md) for details. The silver remote is an unbranded virtual product rendering based on the original project's hand-drawn silhouette and button topology; icons come from Tabler.

Navigation, locale switching, guides, source information, and real model-package downloads remain functional. There is no remote-button demo, demonstration panel, microphone access, Bluetooth access, or OS-control integration.

Both `/zh/` and `/en/` provide the home page, `guide/`, `devices/`, `devices/xiaomi-2-pro/`, and `source/`. Locale switching preserves the corresponding page, and the root entry defaults to Chinese. The home page links to the current DMG and describes the workbench, floating remote, and menu bar.

## Model Snapshot

`public/hub/` is an exported, independent content and ZIP snapshot. `catalog.json` uses subscription format v2 with stable source identity, releases, bilingual model/brand text, relative preview/logo/package assets, the package SHA256, and source-file SHA256 hashes. Builds do not access the network or read sibling repositories. To update the snapshot explicitly:

```sh
python3 /absolute/path/to/remote-hub/scripts/remote_hub.py export-web --output /absolute/path/to/website/public/hub
```

The app starts without real remote models. Add Xiaomi through Library or import the downloaded ZIP directly; folder import is also supported. The ZIP contains model resources, not an application installer. Installed models remain available offline. Subscription refresh and model updates are separate actions: a higher release can update an installation only from its original source, while local imports belong to the local source. Updates preserve user mappings, and removing a subscription leaves installed models in place.

First-launch setup can be skipped, and Settings can reopen it or manage Input Monitoring, Accessibility and subscriptions independently. The interface follows the system language with English fallback.

The app preconfigures `https://raw.githubusercontent.com/szhjia/infinite-remote-hub/main/catalog.json`, which provides the public index, model ZIPs and artwork. The website snapshot and local ZIP import work independently. Resource publication requires an explicitly authorized hub commit/push; no command here publishes automatically.

The public app repository is the default source URL. `PUBLIC_SOURCE_URL` can override it. The Pages workflow uses the site's origin and base path for `PUBLIC_SITE_URL` and `PUBLIC_BASE_PATH` and publishes after a verified build on `main`.

Icon licensing is recorded in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md), and generated-image sources are recorded in [design/asset-source.md](design/asset-source.md). Third-party components and artwork retain their original licenses.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=szhjia/infinite-remote-website&type=Date)](https://star-history.com/#szhjia/infinite-remote-website&Date)

## License

Copyright (C) 2026 Infinite Remote contributors.

This project is licensed under the [GNU General Public License, version 3 or (at your option) any later version](LICENSE) (`GPL-3.0-or-later`). Commercial use is permitted. When distributing the software or a derivative work, you must comply with the GPL's corresponding-source and same-license requirements.
