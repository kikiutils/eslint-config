import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { Linter } from 'eslint';
import {
    beforeAll,
    describe,
    it,
} from 'vitest';

import {
    createConsumerConfigs,
    createSyntaxConfigs,
} from '../_helpers/configs';

const ruleId = 'kikiutils/no-duplicate-template-refs';

describe('no-duplicate-template-refs', () => {
    let configs: TypedFlatConfigItem[];
    const verify = (script: string) => new Linter()
        .verify(`<script setup lang="ts">\n${script}\n</script>\n`, configs, { filename: 'component.vue' })
        .map(({ line, message }) => ({
            firstLine: /on line (\d+)/.exec(message)?.[1],
            line,
        }));

    beforeAll(async () => {
        configs = createSyntaxConfigs(await createConsumerConfigs(), (id) => id === ruleId);
    });

    it.for([
        'const scrollEl = useTemplateRef<HTMLElement>(\'list\');\nconst list = useTemplateRef<HTMLElement>(\'list\');',
        'const list = useTemplateRef(\'list\');\nfunction useDrag() { return useTemplateRef(`list`); }',
        'const key = \'list\'; const list = useTemplateRef(key);\nconst other = useTemplateRef(\'list\');',
    ])('should report the second call with the same key: %s', (script, { expect }) => {
        expect(verify(script)).toEqual([
            {
                firstLine: '2',
                line: 3,
            },
        ]);
    });

    it('should report every later call against the first', ({ expect }) => {
        expect(verify('const a = useTemplateRef(\'list\');\nconst b = useTemplateRef(\'list\');\nconst c = useTemplateRef(\'list\');')).toEqual([
            {
                firstLine: '2',
                line: 3,
            },
            {
                firstLine: '2',
                line: 4,
            },
        ]);
    });

    it.for([
        'const list = useTemplateRef(\'list\');\nconst item = useTemplateRef(\'item\');',
        'const list = useTemplateRef(\'list\');\nconst state = useState(\'list\');',
        'const { first, second } = defineProps<{ first: string; second: string }>();\nconst a = useTemplateRef(first);\nconst b = useTemplateRef(second);',
    ])('should allow different keys: %s', (script, { expect }) => {
        expect(verify(script)).toEqual([]);
    });
});
