export const languages = ['zh', 'en'] as const;
export type Language = typeof languages[number];
export function isLanguage(value: unknown): value is Language { return value === 'zh' || value === 'en'; }
export const otherLanguage = (lang: Language) => lang === 'zh' ? 'en' : 'zh';
export const route = (lang: Language, page = '') => `/${lang}/${page ? page.replace(/^\/+|\/+$/g, '') + '/' : ''}`;

export const copy = {
    zh: {
        brand: '无限遥控器', tagline: 'Infinite Remote', guide: '使用指南', devices: '支持设备', source: '源码与构建',
        start: '开始使用', seeSource: '查看源码', skip: '跳到主要内容',
        title: '用遥控器，\n操作 Mac。', intro: '把常用的 Mac 操作设到遥控器按键上。',
        platform: '需 macOS 14 及以上，并使用已适配的遥控器。',
        footer: '用遥控器操作 Mac。',
        nextTitle: '遥控器可以做什么', nextIntro: '为切换应用、打开媒体和语音听写设置按键。',
        featureTitles: ['切换应用', '打开媒体应用', 'ChatGPT 听写'],
        featureBodies: ['用菜单键打开运行中的应用，方向键选择，确认键切换。', '把常用媒体应用放在一起，用遥控器选中并打开。', '用语音键触发 ChatGPT 听写，再由你决定何时发送。'],
        stepsTitle: '添加型号、授权、设置按键', stepTitles: ['添加型号并配对', '允许必要权限', '设置常用动作'],
        stepBodies: ['在资源库添加型号或直接导入 ZIP，再到 Mac 蓝牙设置中配对。', '引导可稍后完成；输入监控与辅助功能在设置中分别管理。', '选择已安装型号，检查按键映射，保存自己的配置。'],
        supportedTitle: '已适配小米蓝牙遥控器 2 Pro', supportedIntro: '目前已适配小米蓝牙遥控器 2 Pro，其他设备可通过独立型号包添加适配。',
        inspect: '查看设备说明', package: '下载型号包', packageNote: '应用不内置型号，可直接导入此 ZIP。',
        limits: '使用限制', setup: '配对与设置',
    },
    en: {
        brand: 'Infinite Remote', tagline: '', guide: 'Guide', devices: 'Supported remotes', source: 'Source & build',
        start: 'Get started', seeSource: 'View source', skip: 'Skip to content',
        title: 'Use your remote.\nControl your Mac.', intro: 'Assign everyday Mac actions to your remote’s buttons.',
        platform: 'Requires macOS 14 or later and a supported remote.',
        footer: 'Control your Mac with a remote.',
        nextTitle: 'What you can do', nextIntro: 'Assign buttons for switching apps, opening media apps, and dictation.',
        featureTitles: ['Switch apps', 'Open media apps', 'ChatGPT dictation'],
        featureBodies: ['Open running apps with the menu key, navigate, then confirm to switch.', 'Keep your favorite media apps together and open one with the remote.', 'Trigger ChatGPT dictation with the voice key. You decide when to send.'],
        stepsTitle: 'Add a model, allow permissions, map buttons', stepTitles: ['Add a model and pair', 'Allow the permissions', 'Choose your actions'],
        stepBodies: ['Add a model in Remote Library or import a ZIP, then pair in Bluetooth settings.', 'Setup can wait. Manage Input Monitoring and Accessibility separately in Settings.', 'Select an installed model, check mappings, and save your configuration.'],
        supportedTitle: 'Xiaomi Bluetooth Remote 2 Pro is supported', supportedIntro: 'Xiaomi Bluetooth Remote 2 Pro is currently supported. Adapters for other devices can be added through independent model packages.',
        inspect: 'Read device guide', package: 'Download model package', packageNote: 'No models are bundled. Import this ZIP directly.',
        limits: 'Limitations', setup: 'Pairing & setup',
    },
};
