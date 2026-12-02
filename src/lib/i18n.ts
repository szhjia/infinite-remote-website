export const languages = ['zh', 'en'] as const;
export type Language = typeof languages[number];
export function isLanguage(value: unknown): value is Language { return value === 'zh' || value === 'en'; }
export const otherLanguage = (lang: Language) => lang === 'zh' ? 'en' : 'zh';
export const sitePath = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
export const route = (lang: Language, page = '') => sitePath(`${lang}/${page ? page.replace(/^\/+|\/+$/g, '') + '/' : ''}`);

export const permissionInstructions = {
    zh: '先授予「辅助功能」权限。如果引导仍提示需要「输入监控」，再授权。',
    en: 'Allow Accessibility first. If setup still asks for Input Monitoring, grant it.',
};

export const copy = {
    zh: {
        brand: '无限遥控器', tagline: 'Infinite Remote', guide: '使用指南', devices: '支持设备', source: '源码与构建',
        download: '下载 macOS 版', seeSource: '查看源码', skip: '跳到主要内容',
        title: '用遥控器，\n操作 Mac。', intro: '把切换应用、打开媒体和常用快捷键设到蓝牙遥控器上。',
        platform: 'Apple 芯片 · macOS 14 或更高版本',
        releaseSigning: '公开发布的 DMG 使用 Developer ID Application 证书签名，并已通过 Apple 公证。',
        footer: '用遥控器操作 Mac。',
        nextTitle: '从哪里操作', nextIntro: '在工作台配置按键，平时用实体遥控器。需要调整时，可从浮动模型或菜单栏回到工作台。',
        featureTitles: ['配置工作台', '浮动遥控器模型', '菜单栏'],
        featureBodies: ['点示意图上的按键，就能定位对应配置。可为设备支持的单击、双击和长按分配动作，也可以先测试按键信号。', '模型可贴在工作台旁，也可单独显示。用它左上角的按钮打开或关闭工作台。', '首次进入工作台后，图标会显示监听状态。两个窗口都关闭后，也能从这里分别打开。'],
        stepsTitle: '三步开始使用', stepTitles: ['安装并添加型号', '配对并检查权限', '配置第一个按键'],
        stepBodies: ['打开 DMG 并拖入「应用程序」。启动后从资源库添加适配型号，也可导入型号 ZIP。', `在 macOS 蓝牙设置里配对。${permissionInstructions.zh}`, '完成引导后进入工作台，为常用操作选一个按键。可从切换应用、媒体选择器或模拟快捷键开始。'],
        supportedTitle: '支持的遥控器', supportedIntro: '查看已适配型号的配对说明，或下载独立型号包。',
        inspect: '查看设备说明', package: '下载型号包', packageNote: '应用不内置型号，可直接导入此 ZIP。',
        limits: '使用限制', setup: '配对与设置',
    },
    en: {
        brand: 'Infinite Remote', tagline: '', guide: 'Guide', devices: 'Supported remotes', source: 'Source & build',
        download: 'Download for macOS', seeSource: 'View source', skip: 'Skip to content',
        title: 'Use your remote.\nControl your Mac.', intro: 'Switch apps, open media, and run shortcuts with a Bluetooth remote.',
        platform: 'Apple silicon · macOS 14 or later',
        releaseSigning: 'The public DMG is signed with a Developer ID Application certificate and notarized by Apple.',
        footer: 'Control your Mac with a remote.',
        nextTitle: 'Where to find things', nextIntro: 'Map buttons in the workbench and use the physical remote day to day. The floating model and menu bar keep the workbench close at hand.',
        featureTitles: ['Configuration workbench', 'Floating remote model', 'Menu bar'],
        featureBodies: ['Click a button on the diagram to find its mapping. Assign supported single presses, double presses, and holds, or test a button’s signal first.', 'Keep the model beside the workbench or show it on its own. Its top-left button opens and closes the workbench.', 'The icon shows the listening status once the workbench first opens. Use it to bring back either window after both are closed.'],
        stepsTitle: 'Get started in three steps', stepTitles: ['Install and add a model', 'Pair and check permissions', 'Map your first button'],
        stepBodies: ['Open the DMG and drag the app to Applications. Launch it and add a supported model from Library or import a model ZIP.', `Pair in macOS Bluetooth settings. ${permissionInstructions.en}`, 'Finish setup and pick a button in the workbench. Start with app switching, the media selector, or a keyboard shortcut.'],
        supportedTitle: 'Supported remotes', supportedIntro: 'See pairing instructions for supported remotes and download their model packages.',
        inspect: 'Read device guide', package: 'Download model package', packageNote: 'No models are bundled. Import this ZIP directly.',
        limits: 'Limitations', setup: 'Pairing & setup',
    },
};
