import snapshot from '../../public/hub/catalog.json';
import type { Language } from './i18n';
export const catalog = snapshot;
export const models = snapshot.models;

type Capability = {
    id: string;
    description: { en: string; zh?: string };
    status?: { en: string; zh?: string };
};

export function microphoneGuide(model: { capabilities?: Capability[] } | undefined, lang: Language) {
    const microphone = model?.capabilities?.find(capability => capability.id === 'microphone');
    if (!microphone) return;
    return {
        status: microphone.status?.[lang] ?? microphone.status?.en,
        description: microphone.description[lang] ?? microphone.description.en,
    };
}
