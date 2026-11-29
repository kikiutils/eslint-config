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
    createRuleConfig,
    fixTwice,
    verifyRuleIds,
} from '../../utils/lint';

const ruleId = 'kikiutils/consistent-parameter-layout';
const ruleConfig = {
    ...createRuleConfig('consistent-parameter-layout'),
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
};

describe('consistent-parameter-layout', () => {
    it.for([
        '({ a, b }) => {};',
        '({\n    a, b, c\n}) => {};',
        'a({\n    a: 1,\n    b: 2\n});',
        'new A({\n    a: 1,\n    b: 2\n});',
        '(\n    { a, b },\n) => {};',
        'a(\n    {\n        a: 1\n    },\n);',
        'a(\n    ({\n        a: 1\n    }),\n);',
        'function fn(\n    a,\n) {}',
        'a(\n    // keep this reason\n    value,\n);',
        'a(\n    value, // keep this reason\n);',
        'a(/* keep this reason */ value\n);',
        'function fn(\n    // keep this reason\n    value\n) {}',
        'foo(x => bar(\n    a,\n    b,\n));',
        'foo((x => bar(\n    a,\n    b,\n)));',
        'foo(async x => bar(\n    a,\n    b,\n));',
        'a(1, 2, 3);',
        '(a, b, c) => {};',
        'a(() => { work(); });',
        'a(\n    1, {\n        key: 2\n    }\n);',
        '() => {\n    work();\n};',
        'render(<div>\n    text\n</div>\n);',
        'render(<>\n    text\n</>\n);',
    ])('should preserve valid layouts, comments, and JSX: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'fn(a,\n    b, c);',
            'fn(\na,\n    b, c);',
        ],
        [
            'new A(a,\n    b, c);',
            'new A(\na,\n    b, c);',
        ],
        [
            '(a,\n    b, c) => {};',
            '(\na,\n    b, c) => {};',
        ],
        [
            '(\n    { a, b }) => {};',
            '(\n    { a, b }\n) => {};',
        ],
        [
            '({ a, b },\n) => {};',
            '(\n{ a, b },\n) => {};',
        ],
        [
            'a(\n    {\n        a: 1\n    });',
            'a(\n    {\n        a: 1\n    }\n);',
        ],
        [
            'new A(value,\n);',
            'new A(\nvalue,\n);',
        ],
        [
            'a(\n    ({\n        a: 1\n    }));',
            'a(\n    ({\n        a: 1\n    })\n);',
        ],
        [
            'function fn(\n    a) {}',
            'function fn(\n    a\n) {}',
        ],
        [
            'const fn = function (value\n) {};',
            'const fn = function (\nvalue\n) {};',
        ],
        [
            'a(1, 2, () => {\n    work();\n});',
            'a(\n1, 2, () => {\n    work();\n});',
        ],
        [
            'obj.method?.(1, {\n    key: 2\n});',
            'obj.method?.(\n1, {\n    key: 2\n});',
        ],
        [
            'a(({\n    key: 2\n}), 3);',
            'a(\n({\n    key: 2\n}), 3);',
        ],
        [
            'a(/* note */ 1, {\n    key: 2\n});',
            'a(\n/* note */ 1, {\n    key: 2\n});',
        ],
        [
            'function fn({\n    a, b\n}, c) {}',
            'function fn(\n{\n    a, b\n}, c) {}',
        ],
        [
            'a(1, `first\nsecond`);',
            'a(\n1, `first\nsecond`);',
        ],
        [
            'it(\'case\', () => {\n    work();\n});',
            'it(\n\'case\', () => {\n    work();\n});',
        ],
        [
            'describe.concurrent(\'suite\', () => {\n    work();\n});',
            'describe.concurrent(\n\'suite\', () => {\n    work();\n});',
        ],
    ] as const)('should fix only the inconsistent parameter boundaries: %s', ([input, output], { expect }) => {
        expect(verifyRuleIds(input, ruleConfig)).toEqual([ruleId]);
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it('should check nested calls and parameters independently', ({ expect }) => {
        const input = 'import { it } from \'vitest\'; it(\'case\', ({\n    expect\n}) => { a(1, {\n    key: 2\n}); });';
        expect(verifyRuleIds(input, ruleConfig)).toEqual([
            ruleId,
            ruleId,
        ]);
    });

    describe('multiline single-parameter types', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
        });

        const expanded = '(\n    value: Readonlyable<Array<bigint | null>>\n'
          + '      | { [path: string]: bigint | null }\n'
          + '      | { message?: string; values: Readonlyable<Array<bigint | null>> },\n) => {};';

        const compact = expanded.replace('(\n    value', '(value').replace(',\n)', ')');

        it.for([
            {
                input: expanded,
                output: expanded,
            },
            {
                input: compact,
                output: compact,
            },
            {
                input: expanded.replace('(\n', '('),
                output: expanded,
            },
            {
                input: expanded.replace(',\n)', ',)'),
                output: expanded,
            },
        ])('should preserve types and complete boundaries: $input', ({ input, output }, { expect }) => {
            expect(fixTwice(input, configs, 'fixture.ts')).toEqual({
                messages: [],
                output,
                refixed: false,
            });
        });
    });

    describe('formatter integration', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = await createFormatterConfigs((id) => id === ruleId);
        });

        it.for([
            {
                filename: 'fixture.js',
                input: 'fn(a,\n    b, c);',
                output: 'fn(\n    a,\n    b,\n    c,\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'function fn() { return defineScriptAndTemplateVisitors(context.sourceCode, createVisitor, 1, 2, 3, 4, 5, 5, 5,\n    5, 5\n    , 5, 5); }',
                output: 'function fn() {\n    return defineScriptAndTemplateVisitors(\n        context.sourceCode,\n        createVisitor,\n        1,\n        2,\n        3,\n        4,\n        5,\n        5,\n        5,\n        5,\n        5,\n        5,\n        5,\n    );\n}\n',
            },
            {
                filename: 'fixture.js',
                input: 'a(1, 2, () => {\n    work();\n});',
                output: 'a(\n    1,\n    2,\n    () => {\n        work();\n    },\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'new ClassA(\'value\', {\n    cause: \'\'\n});',
                output: 'new ClassA(\n    \'value\',\n    { cause: \'\' },\n);\n',
            },
            {
                filename: 'fixture.js',
                input: '({ a }, {\n    b, c\n}) => {};',
                output: '(\n    { a },\n    { b, c },\n) => {};\n',
            },
            {
                filename: 'fixture.ts',
                input: 'a<{ fn: () => void }>(1, {\n    key: 2\n});',
                output: 'a<{ fn: () => void }>(\n    1,\n    { key: 2 },\n);\n',
            },
            {
                filename: 'fixture.ts',
                input: 'new ClassA<{ fn: () => void }>(1, {\n    key: 2\n});',
                output: 'new ClassA<{ fn: () => void }>(\n    1,\n    { key: 2 },\n);\n',
            },
            {
                filename: 'fixture.ts',
                input: '(a: {\n    key: number\n}, b: number) => {};',
                output: '(\n    a: {\n        key: number;\n    },\n    b: number,\n) => {};\n',
            },
            {
                filename: 'fixture.js',
                input: 'a(({\n    key: 2\n}), 3);',
                output: 'a(\n    { key: 2 },\n    3,\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'function fn({\n    a, b, c\n}, d) {}',
                output: 'function fn(\n    {\n        a,\n        b,\n        c,\n    },\n    d,\n) {}\n',
            },
            {
                filename: 'fixture.tsx',
                input: 'render(<div>\n    text\n</div>);',
                output: 'render(\n    <div>\n        text\n    </div>,\n);\n',
            },
            {
                filename: 'fixture.tsx',
                input: 'render(<div>{fn(1, {\n    key: 2\n})}</div>);',
                output: 'render(\n    <div>\n        {fn(\n            1,\n            { key: 2 },\n        )}\n    </div>,\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'function fn(\n    // rationale\n    value\n) {}',
                output: 'function fn(\n    // rationale\n    value,\n) {}\n',
            },
            {
                filename: 'fixture.js',
                input: 'fn(\n    // rationale\n    value,\n    1,2,3,4\n);',
                output: 'fn(\n    // rationale\n    value,\n    1,\n    2,\n    3,\n    4,\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'foo(x => bar(\n    a,\n    b,\n));',
                output: 'foo((x) => bar(\n    a,\n    b,\n));\n',
            },
            {
                filename: 'fixture.ts',
                input: '(a)<{ fn: () => void }>({\n    key: 2\n});',
                output: 'a<{ fn: () => void }>({ key: 2 });\n',
            },
            {
                filename: 'fixture.ts',
                input: 'new (A)<{ fn: () => void }>({\n    key: 2\n});',
                output: 'new A<{ fn: () => void }>({ key: 2 });\n',
            },
            {
                filename: 'fixture.tsx',
                input: 'render(<>\n    text\n</>);',
                output: 'render(\n    <>\n        text\n    </>,\n);\n',
            },
            ...[
                'fixture.js',
                'fixture.tsx',
            ].map((filename) => ({
                filename,
                input: 'a(\n    {\n        a: 1,\n        b: 2\n    },\n);',
                output: 'a(\n    {\n        a: 1,\n        b: 2,\n    },\n);\n',
            })),
            {
                filename: 'fixture.js',
                input: 'a({\n    a: 1,\n    b: 2\n});',
                output: 'a({\n    a: 1,\n    b: 2,\n});\n',
            },
            {
                filename: 'fixture.js',
                input: '({\n    a, b, c\n}) => {};',
                output: '({\n    a,\n    b,\n    c,\n}) => {};\n',
            },
            {
                filename: 'fixture.js',
                input: '(\n    { a, b },\n) => {};',
                output: '(\n    { a, b },\n) => {};\n',
            },
            {
                filename: 'fixture.js',
                input: '(\n    {\n        a, b, c\n    },\n) => {};',
                output: '(\n    {\n        a,\n        b,\n        c,\n    },\n) => {};\n',
            },
            {
                filename: 'fixture.js',
                input: 'new A(\n    {\n        a: 1,\n        b: 2\n    },\n);',
                output: 'new A(\n    {\n        a: 1,\n        b: 2,\n    },\n);\n',
            },
            {
                filename: 'fixture.js',
                input: 'function fn(\n    value,\n) {}',
                output: 'function fn(\n    value,\n) {}\n',
            },
        ])('should converge to the expected layout in $filename: $input', (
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
