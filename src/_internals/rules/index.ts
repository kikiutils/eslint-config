import { builtinRules } from 'eslint/use-at-your-own-risk';

import { commentIndent } from './comment-indent';
import { compactIterationLayout } from './compact-iteration-layout';
import { consistentConditionLayout } from './consistent-condition-layout';
import { consistentParameterLayout } from './consistent-parameter-layout';
import { nitroRouteMethodSuffix } from './nitro-route-method-suffix';
import { noComposableInHeadGetter } from './no-composable-in-head-getter';
import { noDuplicateTemplateRefs } from './no-duplicate-template-refs';
import { noEmptyImport } from './no-empty-import';
import { noMongooseDocumentRest } from './no-mongoose-document-rest';
import { noMongooseLean } from './no-mongoose-lean';
import { noReactiveComposableReturn } from './no-reactive-composable-return';
import { noReactiveDestructure } from './no-reactive-destructure';
import { noSilentCatch } from './no-silent-catch';
import { noThenableZodRefinement } from './no-thenable-zod-refinement';
import { preferCheckedKeyTypes } from './prefer-checked-key-types';
import { preferEnhancedDate } from './prefer-enhanced-date';
import { preferExclusifyUnion } from './prefer-exclusify-union';
import { promiseFunctionAsync } from './promise-function-async';
import { statementPadding } from './statement-padding';

// Each scope adds its restrictions under its own name: a later config replaces a rule's whole option list, so sharing the core rule would drop the restrictions of every broader scope.
// eslint-disable-next-line ts/no-deprecated -- No supported API exposes core rules yet; typescript-eslint uses it too.
const coreRules = builtinRules;
const noRestrictedImports = coreRules.get('no-restricted-imports')!;
const noRestrictedSyntax = coreRules.get('no-restricted-syntax')!;

export const kikiutilsPlugin = {
    rules: {
        'comment-indent': commentIndent,
        'compact-iteration-layout': compactIterationLayout,
        'consistent-condition-layout': consistentConditionLayout,
        'consistent-parameter-layout': consistentParameterLayout,
        'nitro-route-method-suffix': nitroRouteMethodSuffix,
        'no-composable-in-head-getter': noComposableInHeadGetter,
        'no-duplicate-template-refs': noDuplicateTemplateRefs,
        'no-empty-import': noEmptyImport,
        'no-mongoose-document-rest': noMongooseDocumentRest,
        'no-mongoose-lean': noMongooseLean,
        'no-reactive-composable-return': noReactiveComposableReturn,
        'no-reactive-destructure': noReactiveDestructure,
        'no-restricted-nuxt-app-syntax': noRestrictedSyntax,
        'no-restricted-nuxt-component-syntax': noRestrictedSyntax,
        'no-restricted-nuxt-page-syntax': noRestrictedSyntax,
        'no-restricted-nuxt-server-imports': noRestrictedImports,
        'no-restricted-nuxt-syntax': noRestrictedSyntax,
        'no-restricted-test-imports': noRestrictedImports,
        'no-restricted-test-syntax': noRestrictedSyntax,
        'no-silent-catch': noSilentCatch,
        'no-thenable-zod-refinement': noThenableZodRefinement,
        'prefer-checked-key-types': preferCheckedKeyTypes,
        'prefer-enhanced-date': preferEnhancedDate,
        'prefer-exclusify-union': preferExclusifyUnion,
        'promise-function-async': promiseFunctionAsync,
        'statement-padding': statementPadding,
    },
};
