import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import {
    createConsumerConfigs,
    createFormatterConfigs,
    createSyntaxConfigs,
} from '../../utils/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../../utils/lint';

const ruleId = 'kikiutils/consistent-parameter-layout';

describe('consistent-parameter-layout in Vue', () => {
    let formatConfigs: TypedFlatConfigItem[];
    let ruleConfigs: TypedFlatConfigItem[];

    beforeAll(async () => {
        formatConfigs = await createFormatterConfigs((id) => id === ruleId);
        ruleConfigs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
    });

    const expressions = [
        'fn(1, {\n    key: 2\n}, 3, 4)',
        'new A(1, {\n    key: 2\n})',
        '({\n    a, b\n}, c) => fn(a, c)',
        'fn(\n    1, {\n        key: 2\n}, 3, 4)',
        'fn(1, /* reason */ {\n    key: 2\n}, 3)',
        'fn(1, {\n    key: 2\n}, // reason\n3)',
        'fn((1), ({\n    key: 2\n}), 3)',
    ];

    it.for([
        ...expressions.map((expression) => `<template>\n    <div :value="${expression}" />\n</template>\n`),
        '<template>\n    <button @click="fn(1, {\n    key: 2\n})" />\n</template>\n',
        '<template>\n    {{ fn(1, {\n    key: 2\n}) }}\n</template>\n',
    ])('should format template expressions without circular fixes: %s', (input, { expect }) => {
        expect(verifyRuleIds(input, ruleConfigs, 'fixture.vue')).toContain(ruleId);
        const {
            messages,
            output,
            refixed,
        } = fixTwice(input, formatConfigs, 'fixture.vue');

        expect(messages).toEqual([]);
        expect(output).toMatch(/\(\n/);
        expect(output).toMatch(/\n\s*\)/);
        expect(output).not.toContain(', 3');
        expect(output).not.toContain(', 4');
        expect(output.includes('reason')).toBe(input.includes('reason'));
        expect(refixed).toBe(false);
    });

    it.for([
        '<template>\n    <div :value="fn(\n    { key: 2 },\n)" />\n</template>\n',
        '<template>\n    <div :value="fn(\n    // reason\n    value,\n)" />\n</template>\n',
    ])('should preserve valid single-parameter boundaries and comments: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfigs, 'fixture.vue')).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        'script',
        'script setup',
        'script lang="ts"',
        'script setup lang="ts"',
    ])('should format parameters in <%s>', (tag, { expect }) => {
        const {
            messages,
            output,
            refixed,
        } = fixTwice(`<${tag}>\nfn(1, {\n    key: 2\n});\n</script>\n`, formatConfigs, 'fixture.vue');

        expect(messages).toEqual([]);
        expect(output).toBe(`<${tag}>\nfn(\n    1,\n    { key: 2 },\n);\n</script>\n`);
        expect(refixed).toBe(false);
    });
});
