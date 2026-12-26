import type { TypedFlatConfigItem } from '@antfu/eslint-config';

import { jsdocSettings } from './jsdoc';

// antfu's TypeScript rules also cover `.vue` files, so these overrides are shared by the TS and Vue items.
export const typescriptConfig = {
    rules: {
        'jsdoc/check-tag-names': [
            'error',
            {
                definedTags: [
                    'alpha',
                    'beta',
                    'defaultValue',
                    'eventProperty',
                    'experimental',
                    'hidden',
                    'inheritDoc',
                    'internal',
                    'packageDocumentation',
                    'privateRemarks',
                    'remarks',
                    'sealed',
                    'typeParam',
                    'virtual',
                ],
            },
        ],
        'jsdoc/no-types': 'error',
        'ts/array-type': [
            'error',
            { default: 'array-simple' },
        ],
        'ts/consistent-generic-constructors': [
            'error',
            'constructor',
        ],
        'ts/no-explicit-any': 'error',
        'ts/no-redeclare': 'off',
        // It also rejects members that reuse another enum's value, which keeps the two enums in sync.
        'ts/prefer-literal-enum-member': 'off',
    },
    settings: {
        jsdoc: {
            mode: 'typescript',
            tagNamePreference: {
                ...jsdocSettings.jsdoc.tagNamePreference,
                callback: false,
                class: false,
                constructor: false,
                default: 'defaultValue',
                function: false,
                method: false,
                readonly: false,
                static: false,
                template: false,
                type: false,
                typedef: false,
                typeParam: 'typeParam',
                virtual: 'virtual',
            },
        },
    },
} satisfies TypedFlatConfigItem;
