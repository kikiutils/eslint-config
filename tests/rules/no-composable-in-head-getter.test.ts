import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { Linter } from 'eslint';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createNuxtConfigs } from '../../src/nuxt';
import {
    createConsumerConfigs,
    filterRules,
    getTypeAwareFixturePath,
} from '../_helpers/configs';
import {
    createRuleConfig,
    verifyRuleIds,
} from '../_helpers/lint';

const ruleId = 'kikiutils/no-composable-in-head-getter';
const ruleConfig = createRuleConfig('no-composable-in-head-getter');

// Mirrors Nuxt auto-imports, which declare globals typed as the exports of the source modules.
const declarations = [
    'import * as i18n from \'./i18n\';',
    'import { formatTitle, localize, useLocalize } from \'./i18n\';',
    'declare global { const autoLocalize: typeof import(\'./i18n\').localize; }',
    'declare function computed<T>(getter: () => T): { value: T };',
    'declare function useSeoMeta(input: Record<string, unknown>): void;',
    'declare function useRoute(): { path: string };',
].join('\n');

describe('no-composable-in-head-getter', () => {
    it.for([
        'useSeoMeta({ title: () => useI18n().t(\'title\') });',
        'useHead(() => ({ title: useRoute().meta.title }));',
        'useHead({ meta: [{ content: () => { return useRuntimeConfig().public.name; } }] });',
        'useServerSeoMeta({ description: function () { return useState(\'description\').value; } });',
        'useHead({ title() { return useRoute().path; } });',
        'useSeoMeta({ title: computed(() => useRoute().path) });',
        'useSeoMeta({ title: () => items.map((item) => useI18n().t(item)).join() });',
        'useHead({ meta: items.map((item) => ({ content: () => useI18n().t(item) })) });',
        'useHead({ title: ready ? () => useRoute().path : \'Loading\' });',
    ])('should report a composable called inside a head getter: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual([ruleId]);
    });

    it.for([
        'const { t } = useI18n(); useSeoMeta({ title: () => t(\'title\') });',
        'const route = useRoute(); useHead({ title: () => route.meta.title });',
        'useHead({ title: useRoute().meta.title });',
        'useSeoMeta({ title: items.map((item) => useI18n().t(item)).join() });',
        'watch(() => useRoute().path, refresh);',
        'useHead({ title: \'Home\' });\nconst path = computed(() => useRoute().path);',
        'useHead({ title: () => title.value, link: [{ href: useRoute().path }] });',
        'useHead({ title() { return title.value; }, link: [{ href: useRoute().path }] });',
        'function readPath() { return useRoute().path; }\nuseSeoMeta({ title: () => readPath() });',
    ])('should allow composables called in setup or, without type information, through another function: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual([]);
    });

    describe('with type information', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = filterRules(
                [
                    ...await createConsumerConfigs(),
                    ...createNuxtConfigs({ ssr: true }),
                ],
                (id) => id === ruleId,
            );
        });

        const verify = (code: string, extension: 'ts' | 'vue' = 'ts') => {
            const script = `${declarations}\n${code}\n`;
            const input = extension === 'vue' ? `<script setup lang="ts">\n${script}</script>\n` : script;
            return new Linter().verify(input, configs, { filename: getTypeAwareFixturePath(extension) }).map((message) => message.messageId);
        };

        it.for([
            ['useSeoMeta({ description: () => localize({ en: \'Cat\' }) });'],
            ['useSeoMeta({ description: () => autoLocalize({ en: \'Cat\' }) });'],
            ['useSeoMeta({ description: () => i18n.localize({ en: \'Cat\' }) });'],
            ['const readPath: () => string = () => useRoute().path;\nuseSeoMeta({ description: () => readPath() });'],
            [
                'useSeoMeta({ description: () => autoLocalize({ en: \'Cat\' }) });',
                'vue',
            ],
        ] as const)('should report a function that calls a composable inside a head getter: %s', { timeout: 30_000 }, ([code, extension], { expect }) => {
            expect(verify(code, extension)).toEqual(['indirectGetter']);
        });

        it.for([
            'const format: typeof localize = (messages) => messages?.en;\nuseSeoMeta({ description: () => format({ en: \'Cat\' }) });',
            'useSeoMeta({ title: () => formatTitle(\'Cat\') });',
            'const createReader = () => () => useRoute().path;\nuseSeoMeta({ description: () => createReader() });',
            'const translate: typeof localize = useLocalize() as typeof localize;\nuseSeoMeta({ description: () => translate({ en: \'Cat\' }) });',
            'useSeoMeta({ description: () => untypedHelper() });',
        ])('should allow functions that do not call composables during the getter: %s', { timeout: 30_000 }, (code, { expect }) => {
            expect(verify(code)).toEqual([]);
        });
    });
});
