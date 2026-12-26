import { findVariable } from '@eslint-community/eslint-utils';
import type { Rule } from 'eslint';
import ts from 'typescript';
import type {
    Type,
    TypeChecker,
} from 'typescript';

import type { ParserServices } from './utils';
import { insertImport } from './utils';

// The public typings leave this method out.
type KeyofChecker = TypeChecker & { getIndexType: (type: Type) => Type };

type Utility = keyof typeof replacements;

interface TypeNode {
    literal?: { value?: unknown };
    type: string;
    types?: TypeNode[];
}

interface UtilityNode {
    expression?: Rule.Node;
    typeArguments?: { params: TypeNode[] };
    typeName?: Rule.Node;
}

const replacements = {
    Exclude: 'ExcludeStrict',
    Extract: 'ExtractStrict',
    Merge: 'OverrideProperties',
    Omit: 'Except',
} as const;

const objectFlags = ts.TypeFlags.Intersection | ts.TypeFlags.Object;

// Open string types have no fixed set of members.
const openStringFlags = ts.TypeFlags.Intersection | ts.TypeFlags.String | ts.TypeFlags.StringMapping | ts.TypeFlags.TemplateLiteral;
const unresolvedFlags = ts.TypeFlags.Any | ts.TypeFlags.Index | ts.TypeFlags.InstantiableNonPrimitive | ts.TypeFlags.Never | ts.TypeFlags.Unknown;
const typeFest = 'type-fest';

function getParts(type: Type): Type[] {
    if (type.flags & ts.TypeFlags.Never) return [];
    return type.isUnion() ? type.types : [type];
}

// Only names spelled out here can go stale; `keyof Other` and aliases follow their own source.
function isStringLiteralNode(node: TypeNode): boolean {
    if (node.type === 'TSUnionType') return node.types!.every(isStringLiteralNode);
    return node.type === 'TSLiteralType' && typeof node.literal?.value === 'string';
}

export const preferCheckedKeyTypes: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const services = sourceCode.parserServices as Partial<ParserServices> | undefined;
        if (!services?.program || !services.esTreeNodeToTSNodeMap) return {};
        const checker = services.program.getTypeChecker() as KeyofChecker;
        const { esTreeNodeToTSNodeMap } = services;
        const isVue = context.filename.endsWith('.vue');

        // Generic types may lack the key on purpose, and the checked helpers reject keys they cannot resolve yet.
        function isDeferred(type: Type): boolean {
            if (type.flags & unresolvedFlags) return true;
            if (type.isUnionOrIntersection()) return type.types.some(isDeferred);
            // `x-${string}` is resolved, `x-${T}` is not.
            if (type.flags & ts.TypeFlags.TemplateLiteral) return (type as ts.TemplateLiteralType).types.some(isDeferred);
            if (type.flags & ts.TypeFlags.StringMapping) return isDeferred((type as ts.StringMappingType).type);
            return !!((type as ts.ObjectType).objectFlags & ts.ObjectFlags.Mapped) && isDeferred(checker.getIndexType(type));
        }

        // A `string` index signature accepts every key, and `Omit` drops the known keys next to it while `Except` keeps them.
        function isPlainObject(type: Type): boolean {
            return getParts(type).every((part) => part.flags & objectFlags && !part.getStringIndexType() && !checker.isArrayLikeType(part));
        }

        // `keyof` leaves out private members and tells numeric keys from strings, which property names cannot.
        function getKeys(type: Type): Type[] {
            return getParts(checker.getIndexType(type));
        }

        function isAssignableToAny(type: Type, targets: readonly Type[]): boolean {
            return targets.some((target) => checker.isTypeAssignableTo(type, target));
        }

        function getDefinition(node: Rule.Node, name: string) {
            return findVariable(sourceCode.getScope(node), name)?.defs[0];
        }

        function getTypeFestName(definition: ReturnType<typeof getDefinition>): string | undefined {
            // The typings leave out `import X = …`, whose parent has no `source`.
            if (definition?.type !== 'ImportBinding' || definition.parent.type !== 'ImportDeclaration' || definition.parent.source.value !== typeFest) return;
            return (definition.node as { imported?: { name?: string } }).imported?.name;
        }

        function getUtility(identifier: Rule.Node & { name: string }): undefined | Utility {
            const { name } = identifier;
            const definition = getDefinition(identifier, name);
            if (definition) return getTypeFestName(definition) === 'Merge' ? 'Merge' : undefined;
            return name === 'Exclude' || name === 'Extract' || name === 'Omit' ? name : undefined;
        }

        function getFix(identifier: Rule.Node, replacement: string): null | Rule.ReportFixer {
            const imported = sourceCode.ast.body
                .flatMap((statement) => statement.type === 'ImportDeclaration' ? statement.specifiers : [])
                .find(({ local }) => getTypeFestName(getDefinition(identifier, local.name)) === replacement);

            if (imported) return (fixer) => fixer.replaceText(identifier, imported.local.name);
            if (getDefinition(identifier, replacement)) return null;
            // An import would turn a file of global declarations into a module and hide them from other files.
            if (!isVue && !ts.isExternalModule(esTreeNodeToTSNodeMap.get(identifier).getSourceFile())) return null;
            return (fixer) => [
                insertImport(fixer, sourceCode, `import type { ${replacement} } from '${typeFest}';`),
                fixer.replaceText(identifier, replacement),
            ];
        }

        function check(node: Rule.Node) {
            const {
                expression,
                typeArguments,
                typeName,
            } = node as unknown as UtilityNode;

            const identifier = typeName ?? expression;
            if (identifier?.type !== 'Identifier' || typeArguments?.params.length !== 2) return;
            const utility = getUtility(identifier);
            if (!utility || (utility !== 'Merge' && !isStringLiteralNode(typeArguments.params[1]!))) return;
            const [source, target] = typeArguments.params.map((param) => checker.getTypeAtLocation(esTreeNodeToTSNodeMap.get(param))) as [Type, Type];
            if (isDeferred(source) || isDeferred(target)) return;
            const isMerge = utility === 'Merge';
            const hasKeys = isMerge || utility === 'Omit';
            if (hasKeys ? !isPlainObject(source) : getParts(source).some((part) => part.flags & openStringFlags)) return;
            if (isMerge && (target.isUnion() || !isPlainObject(target))) return;

            const names = isMerge ? getKeys(target) : getParts(target);
            const memberGroups = hasKeys ? getParts(source).map(getKeys) : [getParts(source)];
            const members = memberGroups.flat();
            // As in `Exclude`, a string matches the enum member that holds it. `Merge` overrides by property name, so there an enum key matches its string too.
            const isIn = (group: readonly Type[], name: Type) => group.some((member) => checker.isTypeAssignableTo(member, name))
              || (isMerge && isAssignableToAny(name, group));

            const missing = names.filter((name) => !isIn(members, name));
            if (!missing.length) {
                // Vue's compiler resolves the built-in utilities in `defineProps()` and `defineEmits()` types but fails on the type-fest ones.
                if (isVue && !isMerge) return;
                // `Except` distributes over unions while `Omit` does not.
                if (utility === 'Omit' && source.isUnion()) return;
                // `OverrideProperties` rejects keys that only some members of a union have.
                if (isMerge && !names.every((name) => memberGroups.every((group) => isIn(group, name)))) return;
            }

            const replacement = replacements[utility];
            // `Except` accepts an enum key only as the enum member, not as its string.
            const isFixable = !missing.length && (utility !== 'Omit' || names.every((name) => isAssignableToAny(name, members)));
            context.report({
                data: {
                    keys: missing.map((name) => `\`${checker.typeToString(name)}\``).join(', '),
                    replacement,
                    utility,
                },
                fix: isFixable ? getFix(identifier, replacement) : null,
                messageId: !missing.length ? 'unchecked' : isMerge ? 'added' : 'missing',
                node,
            });
        }

        return {
            TSClassImplements: check,
            TSInterfaceHeritage: check,
            TSTypeReference: check,
        };
    },
    meta: {
        docs: {
            description: 'Require type-fest helpers that reject keys missing from the source type over `Omit`, `Exclude`, `Extract` and `Merge`.',
            requiresTypeChecking: true,
        } as Rule.RuleMetaData['docs'],
        fixable: 'code',
        messages: {
            added: '`Merge` adds {{ keys }}, which the first type does not have. If that is a typo or was renamed, correct it; otherwise use `OverrideProperties` from type-fest for the existing keys and add the new ones with `& { … }`.',
            missing: '{{ keys }} is not in the first type argument, so this `{{ utility }}` ignores it. Correct the name or remove it.',
            unchecked: '`{{ utility }}` accepts names that do not exist, so renaming or removing one in the source type goes unnoticed. Use `{{ replacement }}` from type-fest, which fails to compile then.',
        },
        schema: [],
        type: 'problem',
    },
};
