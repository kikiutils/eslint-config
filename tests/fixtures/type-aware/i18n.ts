declare function useNuxtApp(): { $i18n: { locale: { value: string } } };

export function formatTitle(title: string) {
    return `${title} | Site`;
}

export function localize(messages: Record<string, string>): string;
export function localize(messages?: Record<string, string>): string | undefined;
export function localize(messages?: Record<string, string>) {
    return messages?.[useNuxtApp().$i18n.locale.value];
}

export function useLocalize() {
    const { locale } = useNuxtApp().$i18n;
    return (messages: Record<string, string>) => messages[locale.value];
}
