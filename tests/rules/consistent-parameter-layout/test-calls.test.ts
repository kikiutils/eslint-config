import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { Linter } from 'eslint';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createFormatterConfigs } from '../../utils/configs';
import {
    createRuleConfig,
    fixTwice,
    verifyRuleIds,
} from '../../utils/lint';

const ruleId = 'kikiutils/consistent-parameter-layout';
const config = createRuleConfig('consistent-parameter-layout', { compactTestCalls: true });

describe('consistent-parameter-layout with compactTestCalls', () => {
    const testCalls = [
        'describe',
        'describe.concurrent',
        'it',
        'it.concurrent',
        'it.concurrent.for([1])',
        'it.for([1])',
    ];

    it('should use the option rather than the filename to select test-call layout', ({ expect }) => {
        const input = 'it(\'case\', () => {\n    work();\n});';
        const disabledConfig = createRuleConfig('consistent-parameter-layout', { compactTestCalls: false });
        const messages = new Linter().verify(input, disabledConfig, { filename: 'fixture.test.js' });
        expect(messages.map((message) => message.messageId)).toEqual(['newline']);
    });

    it.for(testCalls)('should preserve compact %s calls', (callee, { expect }) => {
        const input = `${callee}('case', () => {\n    work();\n});`;
        expect(fixTwice(input, config)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for(testCalls)('should compact %s calls', (callee, { expect }) => {
        const input = `${callee}(\n    'case',\n    () => {\n        work();\n    }\n);`;
        const messages = new Linter().verify(input, config);
        expect(messages.map((message) => message.messageId)).toEqual(['compactTestCall']);
        expect(fixTwice(input, config)).toEqual({
            messages: [],
            output: `${callee}('case', () => {\n        work();\n    });`,
            refixed: false,
        });
    });

    it.for([
        [
            'it(\n    \'case\', () => {\n    work();\n});',
            'it(\'case\', () => {\n    work();\n});',
        ],
        [
            'it(\'case\',\n    () => {\n    work();\n});',
            'it(\'case\', () => {\n    work();\n});',
        ],
        [
            'it(\'case\', () => {\n    work();\n}\n);',
            'it(\'case\', () => {\n    work();\n});',
        ],
        [
            'it(\n    \'case\',\n    () => {\n    work();\n    },\n    1000\n);',
            'it(\'case\', () => {\n    work();\n    }, 1000);',
        ],
        [
            'it(\n    `first\nsecond`,\n    () => {\n    // keep body comment\n    work();\n    }\n);',
            'it(`first\nsecond`, () => {\n    // keep body comment\n    work();\n    });',
        ],
    ] as const)('should compact only outer argument gaps: %s', ([input, output], { expect }) => {
        expect(fixTwice(input, config)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it.for([
        'it(\n    // keep name comment\n    \'case\',\n    () => { work(); }\n);',
        'it(\n    \'case\',\n    // keep callback comment\n    () => { work(); }\n);',
        'it(\n    \'case\',\n    () => { work(); } // keep closing comment\n);',
    ])('should preserve argument boundary comments: %s', (input, { expect }) => {
        expect(fixTwice(input, config)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        'it.only',
        'describe.skip',
        'suite.it',
        'it.concurrent.each',
        'it.each([1])',
        'it[\'concurrent\']',
    ])('should retain ordinary layout checks for other callees: %s', (callee, { expect }) => {
        expect(verifyRuleIds(`${callee}('case', () => {\n    work();\n});`, config)).toEqual([ruleId]);
    });

    it('should still check callbacks and calls inside a compact test call', ({ expect }) => {
        const input = 'it.concurrent(\'case\', (a, {\n    b\n}) => { fn(1,\n    2); });';
        expect(verifyRuleIds(input, config)).toEqual([
            ruleId,
            ruleId,
        ]);

        expect(fixTwice(input, config)).toEqual({
            messages: [],
            output: 'it.concurrent(\'case\', (\na, {\n    b\n}) => { fn(\n1,\n    2); });',
            refixed: false,
        });
    });

    describe('formatter integration', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = await createFormatterConfigs((id) => id === ruleId);
        });

        it.for([
            {
                callee: 'it',
                filename: 'fixture.test.js',
            },
            {
                callee: 'describe',
                filename: 'fixture.spec.jsx',
            },
            {
                callee: 'it.concurrent',
                filename: 'fixture.test.mts',
            },
            {
                callee: 'describe.concurrent',
                filename: '__tests__/fixture.cts',
            },
            {
                callee: 'it',
                filename: 'fixture.bench.tsx',
            },
        ])('should converge for $callee in $filename', ({ callee, filename }, { expect }) => {
            const input = `${callee}(\n    'case',\n    () => {\n        work();\n    },\n);\n`;
            expect(fixTwice(input, configs, filename)).toEqual({
                messages: [],
                output: `${callee}('case', () => {\n    work();\n});\n`,
                refixed: false,
            });
        });

        it.for([
            {
                input: 'describe(\n    \'suite\',\n    () => {\n'
                  + '        it(\n            \'case\',\n            () => {\n'
                  + '                work();\n            },\n        );\n    },\n);\n',
                output: 'describe(\'suite\', () => {\n    it(\'case\', () => {\n        work();\n    });\n});\n',
            },
            {
                input: 'it(\n    // keep name comment\n    \'case\',\n    () => {\n        work();\n    },\n);\n',
                output: 'it(\n    // keep name comment\n    \'case\',\n    () => {\n        work();\n    },\n);\n',
            },
        ])('should format nested and commented test calls without circular fixes: $input', ({ input, output }, { expect }) => {
            expect(fixTwice(input, configs, 'fixture.test.ts')).toEqual({
                messages: [],
                output,
                refixed: false,
            });
        });
    });
});
