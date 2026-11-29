import {
    describe,
    it,
} from 'vitest';

import {
    createRuleConfig,
    verifyRuleIds,
} from '../utils/lint';

const ruleConfig = createRuleConfig('no-composable-in-head-getter');

describe('no-composable-in-head-getter', () => {
    it.for([
        'useSeoMeta({ title: () => useI18n().t(\'title\') });',
        'useHead(() => ({ title: useRoute().meta.title }));',
        'useHead({ meta: [{ content: () => { return useRuntimeConfig().public.name; } }] });',
        'useServerSeoMeta({ description: function () { return useState(\'description\').value; } });',
    ])('should report a composable called inside a head getter: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual(['kikiutils/no-composable-in-head-getter']);
    });

    it.for([
        'const { t } = useI18n(); useSeoMeta({ title: () => t(\'title\') });',
        'const route = useRoute(); useHead({ title: () => route.meta.title });',
        'useHead({ title: useRoute().meta.title });',
        'watch(() => useRoute().path, refresh);',
        'useHead({ title: () => user.value.name });',
    ])('should allow composables called in setup: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual([]);
    });
});
