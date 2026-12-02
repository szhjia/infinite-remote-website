import snapshot from '../../public/hub/catalog.json';
import type { Language } from './i18n';
export const catalog = snapshot;

type Capability = {
    id: string;
    description: { en: string; zh?: string };
    status?: { en: string; zh?: string };
};

type Model = {
    id: string;
    name: Record<Language, string>;
    summary: Record<Language, string>;
    setup: Record<Language, string[]>;
    limitations: Record<Language, string[]>;
    package: string;
    packageSHA256: string;
    capabilities?: Capability[];
};

export const models: Model[] = snapshot.models;

export function microphoneGuide(model: Model | undefined, lang: Language) {
    const microphone = model?.capabilities?.find(capability => capability.id === 'microphone');
    if (!microphone) return;
    return {
        status: microphone.status?.[lang] ?? microphone.status?.en,
        description: microphone.description[lang] ?? microphone.description.en,
    };
}
