import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import {
    createConsumerConfigs,
    createSyntaxConfigs,
} from '../_helpers/configs';
import {
    fixTwice,
    verifyRuleIds,
} from '../_helpers/lint';

describe('no-empty-import', () => {
    let configs: TypedFlatConfigItem[];

    beforeAll(async () => {
        configs = createSyntaxConfigs(await createConsumerConfigs(), () => true);
    });

    it.for([
        [
            'fixture.ts',
            'import {} from \'a\';\n',
        ],
        [
            'fixture.ts',
            'import {\n} from \'a\';\nimport type { B } from \'a\';\n\nexport const b: B = 1;\n',
        ],
        [
            'fixture.vue',
            '<script lang="ts" setup>\nimport {} from \'a\';\n\ndefineExpose({ b: 1 });\n</script>\n',
        ],
    ] as const)('should report without removing the empty import in %s: %j', (
        [filename, input],
        { expect },
    ) => {
        const { messages, output } = fixTwice(input, configs, filename);
        expect(messages.map((message) => message.ruleId)).toEqual(['kikiutils/no-empty-import']);
        expect(output).toBe(input);
    });

    it.for([
        'import \'a\';\n',
        'import type {} from \'a\';\n',
        'import { a } from \'a\';\n\na();\n',
    ])('should allow %j', (input, { expect }) => {
        expect(verifyRuleIds(input, configs, 'fixture.ts')).toEqual([]);
    });
});
