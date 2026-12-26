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
} from '../../_helpers/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../../_helpers/lint';

const ruleId = 'kikiutils/consistent-parameter-layout';

describe('consistent-parameter-layout in Vue', () => {
    let formatConfigs: TypedFlatConfigItem[];
    let ruleConfigs: TypedFlatConfigItem[];

    beforeAll(async () => {
        formatConfigs = await createFormatterConfigs((id) => id === ruleId);
        ruleConfigs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        [
            '<div :value="fn(1, {\n    key: 2\n}, 3, 4)" />',
            '<div :value="fn(\n        1,\n        {\n            key: 2\n        },\n        3,\n        4\n    )" />',
        ],
        [
            '<div :value="new A(1, {\n    key: 2\n})" />',
            '<div :value="new A(\n        1,\n        {\n            key: 2\n        }\n    )" />',
        ],
        [
            '<div :value="({\n    a, b\n}, c) => fn(a, c)" />',
            '<div :value="(\n        {\n            a, b\n        },\n        c\n    ) => fn(a, c)" />',
        ],
        [
            '<div :value="fn(\n    1, {\n        key: 2\n}, 3, 4)" />',
            '<div :value="fn(\n        1,\n        {\n            key: 2\n        },\n        3,\n        4\n    )" />',
        ],
        [
            '<div :value="fn(1, /* reason */ {\n    key: 2\n}, 3)" />',
            '<div :value="fn(\n        1,\n        /* reason */ {\n            key: 2\n        },\n        3\n    )" />',
        ],
        [
            '<div :value="fn(1, {\n    key: 2\n}, // reason\n3)" />',
            '<div :value="fn(\n        1,\n        {\n            key: 2\n        }, // reason\n        3\n    )" />',
        ],
        [
            '<div :value="fn((1), ({\n    key: 2\n}), 3)" />',
            '<div :value="fn(\n        (1),\n        ({\n            key: 2\n        }),\n        3\n    )" />',
        ],
        [
            '<button @click="fn(1, {\n    key: 2\n})" />',
            '<button @click="fn(\n        1,\n        {\n            key: 2\n        }\n    )" />',
        ],
        [
            '{{ fn(1, {\n    key: 2\n}) }}',
            '{{ fn(\n        1,\n        {\n            key: 2\n        }\n    ) }}',
        ],
    ] as const)('should format template expressions without circular fixes: %s', ([body, formatted], { expect }) => {
        const input = `<template>\n    ${body}\n</template>\n`;
        expect(verifyRuleIds(input, ruleConfigs, 'fixture.vue')).toEqual([ruleId]);
        expect(fixTwice(input, formatConfigs, 'fixture.vue')).toEqual({
            messages: [],
            output: `<template>\n    ${formatted}\n</template>\n`,
            refixed: false,
        });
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
