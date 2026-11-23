# 无限遥控器官网 · Infinite Remote Website

[English version](README.md)

Astro + TypeScript + 原生 CSS，中英文静态站。Node.js 22.23.4+，npm 9.6.5+；不需要后台、账号、React 或相邻仓库。

GitHub 仓库为 `szhjia/infinite-remote-website`，官网托管于 [GitHub Pages](https://szhjia.github.io/infinite-remote-website/)。

## 开发与验证

```sh
npm ci
npm run check
npm test
npm run build
npm run dev
```

开发入口默认 `http://127.0.0.1:4321/zh/`。在 4323 端口预览静态生产构建：

```sh
npm run preview -- --host 127.0.0.1 --port 4323
```

构建包含双语路由、资源、内链、锚点及静态首屏检查。

更新应用版本时，在 `src/lib/release.ts` 填写版本号与构建号，并将签名后的 Sparkle 更新源原样复制到 `public/appcast.xml`。离线构建会验签，并核对官网的版本号、构建号、发布链接和 DMG 地址。Pages 部署前会重新获取线上更新源并验签，官网构建号须大于或等于线上最高的 Sparkle 构建号。

## 当前视觉范围

首页优先还原第二张设计稿的静态视觉，采用左文案、右产品布局，细节见 [design/notes.md](design/notes.md)。银色遥控器是基于原项目手绘轮廓与按键拓扑生成的去品牌虚拟主视觉，图标来自 Tabler。

导航、语言切换、指南、源码说明与真实型号包下载保留。不包含遥控器按键演示、演示面板、麦克风、蓝牙或系统控制集成。

`/zh/` 与 `/en/` 都提供首页、`guide/`、`devices/`、`devices/xiaomi-2-pro/`、`source/`。语言切换保留对应页面，根入口默认中文。首页提供 v0.0.4 DMG，并说明工作台、浮动模型和菜单栏的用法。

## 型号快照

`public/hub/` 是已导出的独立内容和 ZIP；`catalog.json` 使用 v2 订阅格式，包含稳定来源 ID、release、中英型号/品牌资料、相对预览/图标/包路径、包 SHA256 与源文件 SHA256。构建不联网、不读取兄弟仓库。更新时显式运行：

```sh
python3 /absolute/path/to/remote-hub/scripts/remote_hub.py export-web --output /absolute/path/to/website/public/hub
```

应用首次安装不内置真实型号。可在「资源库」添加小米型号，或直接导入下载的 ZIP，也支持文件夹。ZIP 是型号资源，不是应用安装包。已安装型号离线可用。刷新订阅与更新型号是两个动作：只有原来源的更高 release 才能升级，本地导入归属于本地来源；更新保留用户映射，移除订阅也不删除已安装型号。

首次引导可跳过；「设置」可重新打开引导，分别管理输入监控、辅助功能和订阅。界面跟随系统语言，其他语言回退英语。

应用预配置 `https://raw.githubusercontent.com/szhjia/infinite-remote-hub/main/catalog.json`，官方公开源提供目录、型号 ZIP 和图片；网站快照与本地 ZIP 导入独立可用。资源发布需明确授权后提交并推送 remote-hub，这里的命令不会自动发布。

默认使用公开 App 仓库地址，可用 `PUBLIC_SOURCE_URL` 覆盖。Pages 工作流使用站点的域名和子路径设置 `PUBLIC_SITE_URL` 与 `PUBLIC_BASE_PATH`，在 `main` 构建校验通过后发布。

图标许可见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)，生成图片来源见 [design/asset-source.md](design/asset-source.md)。第三方组件和素材保留其原有许可证。

## Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=szhjia/infinite-remote-website&type=Date)](https://star-history.com/#szhjia/infinite-remote-website&Date)

## 许可证

Copyright (C) 2026 Infinite Remote contributors.

本项目采用 [GNU 通用公共许可证第 3 版或（由你选择）任何更新版本](LICENSE)（`GPL-3.0-or-later`）。允许商业使用；对外分发本软件或衍生作品时，必须遵守 GPL 关于对应源码和相同授权的要求。
