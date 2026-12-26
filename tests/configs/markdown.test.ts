import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { antfu } from '@antfu/eslint-config';
import type { Linter } from 'eslint';
import { ESLint } from 'eslint';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import { createBaseConfigs } from '../../src/base';
import { createStyleFilesConfigs } from '../../src/style';
import { createVueConfig } from '../../src/vue';
import { verifyRuleIds } from '../_helpers/lint';

describe('markdown linting', () => {
    let configs: TypedFlatConfigItem[];

    beforeAll(async () => {
        configs = await antfu(
            {
                typescript: true,
                vue: true,
            },
            createBaseConfigs(),
            createVueConfig(),
            createStyleFilesConfigs(),
        );
    });

    it.for([
        {
            code: 'const value: =',
            language: 'ts',
        },
        {
            code: '<template><div></template>',
            language: 'vue',
        },
        {
            code: '.example{color:red}',
            language: 'css',
        },
    ])('should ignore $language code blocks without reporting or fixing them', async ({ code, language }, { expect }) => {
        // By default, `Linter` skips every code block except JavaScript.
        const eslint = new ESLint({
            fix: true,
            overrideConfig: configs as Linter.Config[],
            overrideConfigFile: true,
        });

        const [result] = await eslint.lintText(`# Example\n\n\`\`\`${language}\n${code}\n\`\`\`\n`, { filePath: 'README.md' });
        expect(result!.messages).toEqual([]);
        expect(result!.output).toBeUndefined();
    });

    it('should still report Markdown content problems', ({ expect }) => {
        expect(verifyRuleIds('# Example\n\n### Skipped level\n', configs, 'README.md')).toEqual(['markdown/heading-increment']);
    });
});
