import { fileURLToPath } from 'node:url';

import type { TypedFlatConfigItem } from '@antfu/eslint-config';
import { antfu } from '@antfu/eslint-config';
import type {
    ESLint,
    Rule,
} from 'eslint';
import { objectEntries } from 'ts-extras';

import { createBaseConfigs } from '../../src/base';
import { createVueConfig } from '../../src/vue';

interface TypedRuleDocs {
    requiresTypeChecking?: boolean;
}

export async function createConsumerConfigs(): Promise<TypedFlatConfigItem[]> {
    return await antfu(
        {
            typescript: true,
            vue: true,
        },
        createBaseConfigs(),
        createVueConfig(),
    );
}

// Layout rules must converge with the formatter rules that rewrite the same whitespace.
export async function createFormatterConfigs(predicate: (ruleId: string) => boolean): Promise<TypedFlatConfigItem[]> {
    return createSyntaxConfigs(
        await createConsumerConfigs(),
        (id) => id.startsWith('style/')
          || id === 'antfu/consistent-list-newline'
          || id === 'vue/html-indent'
          || predicate(id),
    );
}

export function createSyntaxConfigs(
    configs: readonly TypedFlatConfigItem[],
    predicate: (ruleId: string) => boolean,
): TypedFlatConfigItem[] {
    // Syntax-only configs disable type information, so rules that require it cannot run.
    const typedRuleIds = new Set(configs.flatMap(({ plugins = {} }) => objectEntries(
        plugins as Record<string, ESLint.Plugin>,
    ).flatMap(
        ([prefix, plugin]) => objectEntries((plugin.rules ?? {}) as Record<string, Rule.RuleModule>)
            .filter(([, rule]) => (rule.meta?.docs as TypedRuleDocs | undefined)?.requiresTypeChecking)
            .map(([name]) => `${prefix}/${name}`),
    )));

    return [
        ...filterRules(configs, (ruleId) => !typedRuleIds.has(ruleId) && predicate(ruleId)),
        { languageOptions: { parserOptions: { projectService: false } } },
    ];
}

export function filterRules(
    configs: readonly TypedFlatConfigItem[],
    predicate: (ruleId: string) => boolean,
): TypedFlatConfigItem[] {
    return configs.map((config) => ({
        ...config,
        rules: Object.fromEntries(objectEntries(config.rules ?? {}).filter(([ruleId]) => predicate(ruleId))),
    }));
}

// The project service only type-checks files that a tsconfig includes.
export function getTypeAwareFixturePath(extension: 'ts' | 'vue', name = 'fixture'): string {
    return fileURLToPath(new URL(`../fixtures/type-aware/${name}.${extension}`, import.meta.url));
}
