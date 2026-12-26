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
    verifyRuleIds,
} from '../_helpers/lint';

const ruleId = 'kikiutils/consistent-condition-layout';
const ruleConfig = createRuleConfig('consistent-condition-layout');

describe('consistent-condition-layout', () => {
    it('should complete deeply nested parentheses without conflicting fixes', ({ expect }) => {
        const input = `if (${'('.repeat(12)}a && b\n|| c${')'.repeat(12)}) {}`;
        const output = `if (\n${'(\n'.repeat(12)}a \n&& b\n|| c\n${')\n'.repeat(12)}) {}`;
        expect(verifyRuleIds(input, ruleConfig)).toEqual([ruleId]);
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it.for([
        'if (a === 1 || b === 2 || z === 3) {}',
        'if (\n    a === 1\n    || b === 2\n    || z === 3\n) {}',
        'if (\n    a\n    && b\n    || (c && d)\n) {}',
        'if (\n    a\n    && (b === 2)\n) {}',
        'if (\n    a\n    && (\n        b === 2\n    )\n) {}',
        'const value = (a +\n    b);',
        'const value = a && b\n    || c;',
        'const value = (a ?? b\n    ?? c);',
        'const value = -(a +\n    b);',
        'fn({\n    key: 2,\n});',
        'function fn(\n    value,\n) {}',
    ])('should preserve an already valid or unrelated expression: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'if (a && (\n    b === 2)) {}',
            'if (\na \n&& (\n    b === 2\n)\n) {}',
        ],
        [
            'if (a && (b === 2\n)) {}',
            'if (\na \n&& (\nb === 2\n)\n) {}',
        ],
        [
            'if (a && (b ===\n    2)) {}',
            'if (\na \n&& (\nb ===\n    2\n)\n) {}',
        ],
        [
            'if (a && ((\n    b === 2 /* reason */))) {}',
            'if (\na \n&& (\n(\n    b === 2 /* reason */\n)\n)\n) {}',
        ],
        [
            'if (a === 1 || b === 2\n  || z === 3) {}',
            'if (\na === 1 \n|| b === 2\n  || z === 3\n) {}',
        ],
        [
            'if (\n    a && b && c || (d && e)\n) {}',
            'if (\n    a \n&& b \n&& c \n|| (d && e)\n) {}',
        ],
        [
            'if (a && (b || c\n    || d)) {}',
            'if (\na \n&& (\nb \n|| c\n    || d\n)\n) {}',
        ],
        [
            'if (((a && b\n    || c))) {}',
            'if (\n(\n(\na \n&& b\n    || c\n)\n)\n) {}',
        ],
        [
            'while (check({\n    key: 2\n})) {}',
            'while (\ncheck({\n    key: 2\n})\n) {}',
        ],
        [
            'do {} while (check({\n    key: 2\n}));',
            'do {} while (\ncheck({\n    key: 2\n})\n);',
        ],
        [
            'const value = (a && b\n    || c);',
            'const value = (\na \n&& b\n    || c\n);',
        ],
        [
            'if (check({\n    key: 2\n})) {}',
            'if (\ncheck({\n    key: 2\n})\n) {}',
        ],
        [
            'if (!(a && b\n    || c)) {}',
            'if (\n!(\na \n&& b\n    || c\n)\n) {}',
        ],
        [
            'const value = (!(a && b\n    || c));',
            'const value = (\n!(\na \n&& b\n    || c\n)\n);',
        ],
        [
            'if (a /* reason */ && b\n    || c) {}',
            'if (\na /* reason */ \n&& b\n    || c\n) {}',
        ],
        [
            'if (a // reason\n    && b || c) {}',
            'if (\na // reason\n    && b \n|| c\n) {}',
        ],
    ] as const)('should insert only the missing newlines: %s', ([input, output], { expect }) => {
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

        it('should retain mixed-operator diagnostics', ({ expect }) => {
            expect(fixTwice('if (a && b\n    || c) {}', configs, 'fixture.js').messages.map((message) => message.ruleId)).toEqual([
                'style/no-mixed-operators',
                'style/no-mixed-operators',
            ]);
        });

        it.for([
            {
                filename: 'fixture.js',
                input: 'if (a && (\n    b === 2)) {}',
                output: 'if (\n    a\n    && (\n        b === 2\n    )\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'if (a === 1 || b === 2\n  || z === 3) {}',
                output: 'if (\n    a === 1\n    || b === 2\n    || z === 3\n) {}\n',
            },
            {
                filename: 'fixture.ts',
                input: 'if ((a === 1 && b === 2\n    && z === 3) || (a === 1 && b === 2)) {}',
                output: 'if (\n    (\n        a === 1\n        && b === 2\n        && z === 3\n    )\n    || (a === 1 && b === 2)\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'if ((a === 1 && b === 2\n    && z === 3) || (a === 1\n        && b === 2)) {}',
                output: 'if (\n    (\n        a === 1\n        && b === 2\n        && z === 3\n    )\n    || (\n        a === 1\n        && b === 2\n    )\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'if (a ||\n    b || c) {}',
                output: 'if (\n    a\n    || b\n    || c\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'if (a // reason\n    || b || c) {}',
                output: 'if (\n    a // reason\n    || b\n    || c\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'if (check({\n    key: 2\n})) {}',
                output: 'if (\n    check({ key: 2 })\n) {}\n',
            },
            {
                filename: 'fixture.tsx',
                input: 'function Component() { if (a && b\n    && c) return <div />; }',
                output: 'function Component() {\n    if (\n        a\n        && b\n        && c\n    ) return <div />;\n}\n',
            },
            {
                filename: 'fixture.vue',
                input: '<script setup lang="ts">\nif (a && b\n    && c) {}\n</script>\n',
                output: '<script setup lang="ts">\nif (\n    a\n    && b\n    && c\n) {}\n</script>\n',
            },
            {
                filename: 'fixture.vue',
                input: '<template>\n    <div v-if="(a && b\n    && c)" />\n</template>\n',
                output: '<template>\n    <div v-if="(\n        a\n        && b\n        && c\n    )" />\n</template>\n',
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
