import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createFormatterConfigs } from '../_helpers/configs';
import {
    createRuleConfig,
    fixTwice,
} from '../_helpers/lint';

const ruleConfig = createRuleConfig('comment-indent');

describe('comment-indent', () => {
    it.for([
        'const a = {\n    // note\n    b: 1,\n};',
        'const a = {\n    b: 1,\n    // trailing note\n};',
        'switch (a) {\n    case 1:\n        run();\n        // falls through\n    case 2:\n        break;\n}',
        'const a = { // inline note\n    b: 1,\n};',
        'fn(\n    /* note */ value,\n);',
        'const a = {\n    // note\n};',
    ])('should preserve aligned and unrelated comments: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'const a = {\n// note\n    b: 1,\n};',
            'const a = {\n    // note\n    b: 1,\n};',
        ],
        [
            'fn([\n    // first\n    // second\n        value,\n]);',
            'fn([\n        // first\n        // second\n        value,\n]);',
        ],
        [
            'fn(\n    /* Notes:\n\n     * keep this line aligned\n     */\n        value,\n);',
            'fn(\n        /* Notes:\n\n         * keep this line aligned\n         */\n        value,\n);',
        ],
    ] as const)('should align comments after an opening bracket with the next code: %s', ([input, output], { expect }) => {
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

        const props = 'withDefaults(defineProps<{\n    // first\n    size?: string;\n}>(), { size: \'1rem\' });';
        const propsOutput = 'withDefaults(\n    defineProps<{\n        // first\n        size?: string;\n    }>(),\n    { size: \'1rem\' },\n);\n';

        it.for([
            {
                filename: 'fixture.ts',
                input: props,
                output: propsOutput,
            },
            {
                filename: 'fixture.vue',
                input: `<script setup lang="ts">\n${props}\n</script>\n`,
                output: `<script setup lang="ts">\n${propsOutput}</script>\n`,
            },
            {
                filename: 'fixture.ts',
                input: 'withDefaults(defineProps<{\n    /**\n     * CSS size.\n     */\n    size?: string;\n}>(), { size: \'1rem\' });',
                output: 'withDefaults(\n    defineProps<{\n        /**\n         * CSS size.\n         */\n        size?: string;\n    }>(),\n    { size: \'1rem\' },\n);\n',
            },
            {
                filename: 'fixture.ts',
                input: 'const label = labels[\n// Use the active locale.\n\n    locale\n];',
                output: 'const label = labels[\n// Use the active locale.\n\n    locale\n];\n',
            },
            {
                filename: 'fixture.ts',
                input: 'fn(a, {\n  // two-space\n  b: 1,\n});',
                output: 'fn(\n    a,\n    {\n        // two-space\n        b: 1,\n    },\n);\n',
            },
            {
                filename: 'fixture.ts',
                input: 'if (check({\n    // note\n    a: 1,\n}) && b) {}',
                output: 'if (\n    check({\n        // note\n        a: 1,\n    })\n    && b\n) {}\n',
            },
        ])('should keep comments with their nested code in $filename: $input', (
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
