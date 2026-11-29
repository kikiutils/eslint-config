declare function defineNuxtConfig<T>(config: T): T;

export default defineNuxtConfig({
    devtools: { enabled: false },
    ssr: false,
});
