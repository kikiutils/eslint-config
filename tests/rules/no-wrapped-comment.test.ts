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
    verifyRuleIds,
} from '../utils/lint';

const ruleConfig = createRuleConfig('no-wrapped-comment');
// The directives in the cases suppress nothing, which ESLint would otherwise report and remove.
const ignoreConfig = [
    ruleConfig,
    { linterOptions: { reportUnusedDisableDirectives: 'off' as const } },
];

// 77 columns, so that the next word passes the 80 a hand wrap would stop at.
const long = `// ${'word '.repeat(14)}ends`;
const longText = long.slice(3);

describe('no-wrapped-comment', () => {
    it.for([
        [
            'a single long line',
            long,
        ],
        [
            'paragraphs separated by an empty comment line',
            `${long}\n//\n// Next paragraph.`,
        ],
        [
            'a line ending a sentence',
            `${long}.\n// Next sentence.`,
        ],
        [
            'a line ending with a colon',
            `${long}:\n// detail`,
        ],
        [
            'a line ending with a semicolon',
            `${long};\n// detail`,
        ],
        [
            'a line ending with a CJK full stop',
            `// ${'中文說明'.repeat(10)}。\n// 下一句。`,
        ],
        [
            'short section labels',
            '// Constants\n// Variables',
        ],
        [
            'short commented-out code',
            '// const value = compute(input)\n// use(value)',
        ],
        [
            'a trailing comment followed by an own-line comment',
            `const a = 1; ${long}\n// next line`,
        ],
        [
            'an own-line comment followed by a trailing comment',
            `${long}\nconst a = 1; // next`,
        ],
        [
            'an ESLint directive on the next line',
            `${long}\n// eslint-disable-next-line no-console\nconsole.log(1);`,
        ],
        [
            'an ESLint directive on the first line',
            `// eslint-disable-next-line no-console -- ${'reason '.repeat(10)}\n// next`,
        ],
        [
            'a TypeScript directive',
            `${long}\n// @ts-expect-error -- reason\nconst a = '';`,
        ],
        [
            'a triple-slash directive',
            `/// <reference types="node" />\n/// <reference types="${'x'.repeat(70)}" />`,
        ],
        [
            'region markers',
            `// #region ${'name '.repeat(16)}\n// #endregion`,
        ],
        [
            'a list item on the next line',
            `${long}\n// - item`,
        ],
        [
            'a numbered list item on the next line',
            `${long}\n// 1. item`,
        ],
        [
            'list item text continued as the next item',
            `// - ${'word '.repeat(15)}x\n// - next.`,
        ],
        [
            'a deeper indented code block',
            `${long}\n//     const a = 1;`,
        ],
        [
            'a line ending with a URL',
            `// See ${'https://example.com/'.padEnd(75, 'a')}\n// for details`,
        ],
        [
            'a blank line between the comments',
            `${long}\n\n// next`,
        ],
        [
            'different indentation',
            `function f() {\n    ${long}\n// next\n}`,
        ],
        [
            'a line ending with a closing parenthesis, as commented-out code does',
            '// const configuration = await loadConfigurationFromEnvironment(process.env.NODE_ENV)\n// await startServer(configuration);',
        ],
        [
            'source map pragmas',
            `new Error().stack;\n//# sourceMappingURL=${'generated/modules/'.repeat(4)}notifications.js.map\n//# sourceURL=notifications.js`,
        ],
        [
            'legacy source map pragmas',
            `//@ sourceMappingURL=${'generated/modules/'.repeat(4)}a.js.map\n//@ sourceURL=a.js`,
        ],
        [
            'consecutive TODO entries',
            '// TODO: Remove the compatibility adapter when all supported clients have migrated\n// TODO: Add a regression test.',
        ],
        [
            'license header tags',
            '// SPDX-FileCopyrightText: 2024 The Application Platform and Infrastructure Engineering Team\n// SPDX-License-Identifier: MIT',
        ],
        [
            'a wrapped paragraph followed by a short label, which a later pass must not absorb',
            '// Retry the request when the remote service closes the connection before sending any\n// response\n// Authentication',
        ],
        [
            'commented-out code with a comment of its own',
            '// const endpoint = config.primaryEndpoint; // Use the primary endpoint during migration\n// startServer(endpoint);',
        ],
        [
            'a quotation closing a sentence, then a heading',
            '// The monitoring service preserves the original error message: "Connection closed before authentication."\n// Public API:',
        ],
        [
            'JSDoc-like tags in line comments',
            '// @param configuration The connection settings used by the background notification service\n// @returns The active connection.',
        ],
        [
            'commented-out statements, the second with a comment of its own',
            '// const endpoint = configuration.services.notifications.production.webhookEndpoint\n// sendNotification(endpoint); // Retry once on timeout.',
        ],
        [
            'a short CJK heading before a CJK sentence',
            '// 權限檢查\n// 如果使用者沒有管理員權限，就必須在讀取任何資料之前結束請求，並回傳對應的錯誤訊息。',
        ],
        [
            'consecutive owner-qualified TODO entries',
            '// TODO(alice): Remove the legacy adapter once all production workers use the new queue\n// TODO(bob): Update the deployment guide.',
        ],
        [
            'a joined paragraph followed by a short label',
            `${long} response\n// Authentication`,
        ],
        [
            'a paragraph whose last line does not end a sentence',
            `${long}\n// and continues`,
        ],
        [
            'block comments',
            `/* ${longText}\n   next */`,
        ],
        [
            'consecutive block and line comments',
            `/* ${longText} */\n// next`,
        ],
        [
            'a line comment after a block comment line',
            `${long}\n/* next */`,
        ],
    ] as const)('should ignore %s', ([, input], { expect }) => {
        expect(fixTwice(input, ignoreConfig)).toEqual({
            messages: [],
            output: input,
            refixed: false,
        });
    });

    it.for([
        [
            'a two-line wrap',
            `${long}\n// and continues here.`,
            `${long} and continues here.`,
        ],
        [
            'a paragraph wrapped over three lines, in one pass',
            `${long}\n// ${longText}\n// and ends.`,
            `${long} ${longText} and ends.`,
        ],
        [
            'a line ending with a comma',
            `// ${'word '.repeat(15)}one,\n// two.`,
            `// ${'word '.repeat(15)}one, two.`,
        ],
        [
            'trailing spaces on the first line',
            `${long}   \n// next.`,
            `${long} next.`,
        ],
        [
            'an indented comment',
            `function f() {\n    ${long}\n    // next.\n}`,
            `function f() {\n    ${long} next.\n}`,
        ],
        [
            'a comment indented with tabs, counted as four columns',
            `\t\t// ${'word '.repeat(13)}x\n\t\t// next.`,
            `\t\t// ${'word '.repeat(13)}x next.`,
        ],
        [
            'CJK text, joined without a space',
            `// ${'中文說明'.repeat(10)}\n// 接續的句子。`,
            `// ${'中文說明'.repeat(10)}接續的句子。`,
        ],
        [
            'CJK text ending with a full-width comma',
            `// ${'中文說明'.repeat(10)}，\n// 接續的句子。`,
            `// ${'中文說明'.repeat(10)}，接續的句子。`,
        ],
        [
            'CJK text followed by Latin text, joined with a space',
            `// ${'中文說明'.repeat(10)}\n// Bun 的設定。`,
            `// ${'中文說明'.repeat(10)} Bun 的設定。`,
        ],
        [
            'a wrapped quotation, without absorbing the heading after it',
            '// The monitoring service preserves the original error message: "Connection closed before\n// authentication."\n// Public API:',
            '// The monitoring service preserves the original error message: "Connection closed before authentication."\n// Public API:',
        ],
        [
            'Latin text followed by CJK text, joined with a space',
            `${long} more\n// 中文接續。`,
            `${long} more 中文接續。`,
        ],
        [
            'a full-width comma followed by Latin text, joined without a space',
            `// ${'中文說明'.repeat(10)}，\n// Bun 的設定。`,
            `// ${'中文說明'.repeat(10)}，Bun 的設定。`,
        ],
        [
            'Latin text followed by a full-width parenthesis, joined without a space',
            `${long} more\n// （說明）。`,
            `${long} more（說明）。`,
        ],
        [
            'comments without a space after the slashes',
            `//${'word '.repeat(16)}x\n//next.`,
            `//${'word '.repeat(16)}x next.`,
        ],
    ] as const)('should join %s', (
        [
            , input,
            output,
        ],
        { expect },
    ) => {
        expect(fixTwice(input, ruleConfig)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });

    it('should report each line that continues on the next', ({ expect }) => {
        expect(verifyRuleIds(`${long}\n// ${longText}\n// end.`, ruleConfig)).toEqual([
            'kikiutils/no-wrapped-comment',
            'kikiutils/no-wrapped-comment',
        ]);
    });

    describe('formatter integration', () => {
        let configs: TypedFlatConfigItem[];

        beforeAll(async () => {
            configs = await createFormatterConfigs((id) => id.startsWith('kikiutils/'));
        });

        it.for([
            {
                filename: 'fixture.ts',
                input: `const a = {\n    ${long}\n    // next.\n    b: 1,\n};\n`,
                output: `const a = {\n    ${long} next.\n    b: 1,\n};\n`,
            },
            {
                filename: 'fixture.vue',
                input: `<script setup lang="ts">\n${long}\n// next.\nconst a = 1;\n</script>\n`,
                output: `<script setup lang="ts">\n${long} next.\nconst a = 1;\n</script>\n`,
            },
            {
                filename: 'fixture.vue',
                input: `<template>\n    <!-- ${longText}\n    next -->\n    <div />\n</template>\n`,
                output: `<template>\n    <!-- ${longText}\n    next -->\n    <div />\n</template>\n`,
            },
        ])('should converge with the formatter in $filename', (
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
