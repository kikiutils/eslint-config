import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createFormatterConfigs } from '../utils/configs';
import {
    createRuleConfig,
    fixTwice,
} from '../utils/lint';

const ruleConfig = createRuleConfig('compact-iteration-layout');

describe('compact-iteration-layout', () => {
    it.for([
        'for (const v of []) {}',
        'for (const v of [\n    1,\n    2,\n]) {}',
        'for (const key in {\n    a: 1,\n}) {}',
        'for (\n    let i = 0;\n    i < 2;\n    i++\n) {}',
        'for (\n    // keep reason\n    const v of [] // keep ending\n) {}',
    ])('should preserve valid layouts and boundary comments: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'for (\n    (v) of values\n) {}',
            'for ((v) of values) {}',
        ],
        [
            'for (\n    const v of [\n        1,\n        2,\n    ]\n) {}',
            'for (const v of [\n        1,\n        2,\n    ]) {}',
        ],
        [
            'for (\n    const v of []) {}',
            'for (const v of []) {}',
        ],
        [
            'for (const v of []\n) {}',
            'for (const v of []) {}',
        ],
        [
            'for (\n    const key in {\n        a: 1,\n    }\n) {}',
            'for (const key in {\n        a: 1,\n    }) {}',
        ],
        [
            'for (\n    const [a, b] of values\n) ;',
            'for (const [a, b] of values) ;',
        ],
        [
            'async function fn() { for await (\n    const v of values\n) {} }',
            'async function fn() { for await (const v of values) {} }',
        ],
        [
            'for (\n    /* keep reason */ const v of []\n) {}',
            'for (\n    /* keep reason */ const v of []) {}',
        ],
        [
            'for (\n    const v of [] // keep ending\n) {}',
            'for (const v of [] // keep ending\n) {}',
        ],
    ] as const)('should remove only boundary whitespace: %s', ([input, output], { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    describe('formatter integration', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = await createFormatterConfigs((id) => id.startsWith('kikiutils/'));
        });

        const input = 'for (\n    const v of [\n        1,\n        2,\n        3,\n        4,\n    ]\n) {}';
        const output = 'for (const v of [\n    1,\n    2,\n    3,\n    4,\n]) {}\n';

        it.for([
            {
                filename: 'fixture.js',
                input,
                output,
            },
            {
                filename: 'fixture.ts',
                input: input.replace(']\n)', '] as const\n)'),
                output: output.replace('])', '] as const)'),
            },
            {
                filename: 'fixture.vue',
                input: `<script setup lang="ts">\n${input}\n</script>\n`,
                output: `<script setup lang="ts">\n${output}</script>\n`,
            },
        ])('should converge with existing formatters in $filename: $input', (
            {
                filename,
                input,
                output,
            },
            { expect },
        ) => {
            expect(fixTwice(input, configs, filename)).toEqual({
                messages: [],
                output,
                refixed: false,
            });
        });
    });
});
