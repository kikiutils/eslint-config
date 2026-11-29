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
} from '../utils/configs';
import {
    createRuleConfig,
    fixTwice,
} from '../utils/lint';

const ruleId = 'kikiutils/statement-padding';
const ruleConfig = createRuleConfig('statement-padding');

describe('statement-padding', () => {
    it.for([
        'const a = 1;\nconst b = 2;\nfn(a, b);',
        'let x = a;\n    let xx = b;\nlet d = 444;',
        '// leading\n// comment\nconst a = 1;\nnext();',
        'const a = 1;\nconst b = {\n    value: 2,\n};',
        'import {\n    a,\n} from \'one\';\nimport { b } from \'two\';\nfn(a, b);',
        'fn(\n    a,\n);\nimport { b } from \'two\';',
        'export {\n    a,\n} from \'one\';\nnext();',
        'fn(\n    a,\n);\nexport { b } from \'two\';',
        'fn(\n    a,\n);\nexport * from \'two\';',
        'fn(\n    a,\n    b,\n);',
        'if (a) {\n    if (b) {\n        fn();\n    }\n}',
        'if (a) {\n    fn();\n} else {\n    other();\n}',
        'try {\n    fn();\n} catch (error) {\n    other();\n} finally {\n    end();\n}',
        'fn(\n    a,\n    b,\n);\n\nnext();',
        'fn(\n    a,\n    b,\n);\n\n// next reason\nnext();',
        'const a = { x: 1 };\nconst b = [1, 2];\nfn(a, b);',
        'const a = {\n    x: 1,\n    y: 2,\n};',
        'const a = [\n    1,\n    2,\n];',
        'fn()\n    .first()\n    .second();',
        'switch (a) {\n    case 1:\n        fn();\n        break;\n    case 2:\n        other();\n        break;\n}',
    ])('should preserve valid spacing and continuous structures: %s', (input, { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'fn(\n    a,\n);\n/* reason\n\ncontinued */\nnext();',
            'fn(\n    a,\n);\n\n/* reason\n\ncontinued */\nnext();',
        ],
        [
            'do {\n    work();\n} while (pending);\nnext();',
            'do {\n    work();\n} while (pending);\n\nnext();',
        ],
        [
            'const result = items.map(\n    transform,\n).filter(Boolean);\nuse(result);',
            'const result = items.map(\n    transform,\n).filter(Boolean);\n\nuse(result);',
        ],
        [
            'const text = `first\nsecond`;\nnext();',
            'const text = `first\nsecond`;\n\nnext();',
        ],
        [
            'fn(\n    a,\n); /* trailing\nreason */ next();',
            'fn(\n    a,\n); /* trailing\nreason */ \n\nnext();',
        ],
        [
            'fn(\n    a,\n); /* trailing\n\nreason */ next();',
            'fn(\n    a,\n); /* trailing\n\nreason */ \n\nnext();',
        ],
        [
            'fn(\n    a,\n); /* trailing\nreason */ // still trailing\n// next reason\nnext();',
            'fn(\n    a,\n); /* trailing\nreason */ // still trailing\n\n// next reason\nnext();',
        ],
        [
            'fn(\n    a,\n);\n// next reason\n\nnext();',
            'fn(\n    a,\n);\n\n// next reason\n\nnext();',
        ],
        [
            'export function fn() {}\nnext();',
            'export function fn() {}\n\nnext();',
        ],
        [
            'function fn() {\n    work();\n}\nexport { fn };',
            'function fn() {\n    work();\n}\n\nexport { fn };',
        ],
        [
            'function fn() {}\n\nexport {\n    fn,\n};\nnext();',
            'function fn() {}\n\nexport {\n    fn,\n};\n\nnext();',
        ],
        [
            'const result = fn(\n    a,\n    b,\n);\ncheck(result);',
            'const result = fn(\n    a,\n    b,\n);\n\ncheck(result);',
        ],
        [
            'const a = {\n    x: 1,\n};\nfn(a);',
            'const a = {\n    x: 1,\n};\n\nfn(a);',
        ],
        [
            'const a = [\n    1,\n];\nfn(a);',
            'const a = [\n    1,\n];\n\nfn(a);',
        ],
        [
            'if (a) {\n    fn();\n}\nend();',
            'if (a) {\n    fn();\n}\n\nend();',
        ],
        [
            'if (a) { fn(); }\nend();',
            'if (a) { fn(); }\n\nend();',
        ],
        [
            'fn()\n    .first();\nnext();',
            'fn()\n    .first();\n\nnext();',
        ],
        [
            'fn(\n    a,\n); next();',
            'fn(\n    a,\n); \n\nnext();',
        ],
        [
            'fn(\n    a,\n); // trailing reason\n// next reason\nnext();',
            'fn(\n    a,\n); // trailing reason\n\n// next reason\nnext();',
        ],
        [
            'fn(\n    a,\n); /* trailing\nreason */\nnext();',
            'fn(\n    a,\n); /* trailing\nreason */\n\nnext();',
        ],
        [
            'function fn() {\n    if (a) { work(); }\n    next();\n}',
            'function fn() {\n    if (a) { work(); }\n\n    next();\n}',
        ],
        [
            'switch (a) { case 1: if (b) { fn(); }\n    next(); }',
            'switch (a) { case 1: if (b) { fn(); }\n\n    next(); }',
        ],
        [
            'class A { static { if (a) { fn(); }\n    next(); } }',
            'class A { static { if (a) { fn(); }\n\n    next(); } }',
        ],
    ] as const)('should insert a blank line only between sibling statements: %s', ([input, output], { expect }) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    describe('typescript', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
        });

        it.for([
            [
                'type A = number;\nfunction fn() {\n    work();\n}\nexport type { A };',
                'type A = number;\nfunction fn() {\n    work();\n}\n\nexport type { A };',
            ],
            [
                'declare module \'vue\' {\n    interface A {\n        a: string;\n    }\n    interface B {\n        b: string;\n    }\n}',
                'declare module \'vue\' {\n    interface A {\n        a: string;\n    }\n\n    interface B {\n        b: string;\n    }\n}',
            ],
        ] as const)('should pad TypeScript statements: %s', ([input, output], { expect }) => {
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
            configs = await createFormatterConfigs((id) => id.startsWith('kikiutils/'));
        });

        const wrap = (filename: string, code: string) => filename.endsWith('.vue') ? `<script setup lang="ts">\n${code}</script>\n` : code;
        const nested = 'function fn() {\n    if (enabled) {\n        if (ready) {\n            start();\n        }\n    }\n    const result = call(\n        first,\n        second,\n    );\n    check(result);\n}\n';

        it.for([
            'fixture.js',
            'fixture.ts',
            'fixture.vue',
        ].flatMap((filename) => [
            {
                filename,
                input: nested,
                output: nested
                    .replace('    }\n    const', '    }\n\n    const')
                    .replace('    );\n    check', '    );\n\n    check'),
            },
            {
                filename,
                input: 'let x = a;\n    let xx = b;\nlet d = 444;\n',
                output: 'let x = a;\nlet xx = b;\nlet d = 444;\n',
            },
        ]))('should converge with existing formatters in $filename: $input', (
            {
                filename,
                input,
                output,
            },
            { expect },
        ) => {
            expect(fixTwice(wrap(filename, input), configs, filename)).toEqual({
                messages: [],
                output: wrap(filename, output),
                refixed: false,
            });
        });
    });
});
