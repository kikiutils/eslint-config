declare function defineNuxtConfig<T>(config: T): T;

export default defineNuxtConfig({
    routeRules: { '/admin/**': { ssr: false } },
    // ssr: false,
});
