import ts from 'typescript';
import type {
    Symbol as TsSymbol,
    Type,
    TypeChecker,
} from 'typescript';

// `Reactive` (reactive), `ShallowReactive` (shallowReactive), `DeepReadonly` (readonly) and `ShallowUnwrapRef` (proxyRefs).
// `UnwrapRefSimple` is the mapped type behind `Reactive` and also what a ref's `.value` unwraps to.
const reactiveProxyAliases = new Set([
    'DeepReadonly',
    'Reactive',
    'ShallowReactive',
    'ShallowUnwrapRef',
    'UnwrapRefSimple',
]);

// A plain-object result is not an alias reference but the alias's own mapped type (e.g. `{ a: number }` from
// `reactive({ a: 1 })`), so the alias only survives as the declaration enclosing that mapped type.
function getOriginAlias(checker: TypeChecker, type: Type): TsSymbol | undefined {
    if (type.aliasSymbol) return type.aliasSymbol;
    const declaration = type.getSymbol()?.declarations?.[0];
    if (!declaration || !ts.isMappedTypeNode(declaration)) return;
    let node = declaration.parent;
    while (!ts.isTypeAliasDeclaration(node)) {
        if (!node.parent) return;
        node = node.parent;
    }

    return checker.getSymbolAtLocation(node.name);
}

// The qualified name is `"<module path>".Name`: a quoted package path for installs or a bare module name for ambient declarations.
export function isReactiveProxy(checker: TypeChecker, type: Type): boolean {
    if (type.isUnion()) return type.types.some((part) => isReactiveProxy(checker, part));
    const alias = getOriginAlias(checker, type);
    if (!alias) return false;
    const match = /^"(.+)"\.(\w+)$/.exec(checker.getFullyQualifiedName(alias));
    return !!match
      && reactiveProxyAliases.has(match[2]!)
      && (match[1] === '@vue/reactivity' || match[1]!.includes('/@vue/reactivity/'));
}
