import type {
    Rule,
    Scope,
    SourceCode,
} from 'eslint';
import type {
    Node,
    Type,
    TypeChecker,
} from 'typescript';

type Callee = Extract<Rule.Node, { type: 'CallExpression' }>['callee'];
type MemberNode = Extract<Callee, { type: 'MemberExpression' }>;

export type TokenStore = Pick<
    SourceCode,
    'commentsExistBetween' | 'getFirstTokenBetween' | 'getLastToken' | 'getTokenAfter' | 'getTokenBefore' | 'getTokensBetween'
>;

export interface ParserServices {
    esTreeNodeToTSNodeMap: { get: (node: unknown) => Node };
    getContextualType: (node: unknown) => Type | undefined;
    getTypeAtLocation: (node: unknown) => Type;
    program: { getTypeChecker: () => TypeChecker };
}

export const composablePattern = /^use[A-Z]/;

interface TemplateParserServices {
    defineTemplateBodyVisitor?: (
        templateVisitor: Rule.RuleListener,
        scriptVisitor: Rule.RuleListener,
    ) => Rule.RuleListener;

    getTemplateBodyTokenStore?: () => TokenStore;
}

export function defineScriptAndTemplateVisitors(
    sourceCode: SourceCode,
    createVisitor: (tokenStore: TokenStore, isTemplate: boolean) => Rule.RuleListener,
): Rule.RuleListener {
    const scriptVisitor = createVisitor(sourceCode, false);
    const parserServices = sourceCode.parserServices as TemplateParserServices;
    if (!parserServices.defineTemplateBodyVisitor || !parserServices.getTemplateBodyTokenStore) return scriptVisitor;

    return parserServices.defineTemplateBodyVisitor(
        createVisitor(parserServices.getTemplateBodyTokenStore(), true),
        scriptVisitor,
    );
}

export function getImportSource(definition: Scope.Definition): unknown {
    // The typings leave out `import X = …`, whose parent has no `source`.
    return definition.type === 'ImportBinding' && definition.parent.type === 'ImportDeclaration' ? definition.parent.source.value : undefined;
}

export function hasProperty(type: Type, name: string): boolean {
    return (type.isUnion() ? type.types : [type]).some((part) => part.getProperty(name));
}

export function insertImport(fixer: Rule.RuleFixer, sourceCode: SourceCode, importText: string): Rule.Fix {
    const { body } = sourceCode.ast;
    const lastImport = body.findLast((statement) => statement.type === 'ImportDeclaration');
    if (lastImport) {
        // A trailing comment, such as `// eslint-disable-line`, stays on the import it belongs to.
        const after = sourceCode.getTokenAfter(lastImport, { includeComments: true });
        const isTrailingComment = (after?.type === 'Block' || after?.type === 'Line') && after.loc!.start.line === lastImport.loc!.end.line;
        return fixer.insertTextAfterRange((isTrailingComment ? after : lastImport).range!, `\n${importText}`);
    }

    const lastDirective = body.findLast((statement) => 'directive' in statement && !!statement.directive);
    if (lastDirective) return fixer.insertTextAfter(lastDirective, `\n\n${importText}`);
    // Comments directly above the first statement, such as JSDoc or `eslint-disable-next-line`, stay attached to it. `/// <reference>` and `@ts-nocheck` only work above every statement.
    const [first] = body;
    let range = first!.range!;
    let line = first!.loc!.start.line;
    for (const comment of sourceCode.getCommentsBefore(first!).toReversed()) {
        if ((comment.type as string) === 'Shebang' || /^(?:\/\s*<|\s*@ts-(?:no)?check\b)/.test(comment.value) || comment.loc!.end.line + 1 < line) break;
        range = comment.range!;
        line = comment.loc!.start.line;
    }

    return fixer.insertTextBeforeRange(range, `${importText}\n\n`);
}

export function insertNewlines(offsets: readonly number[]): Rule.ReportFixer {
    return (fixer) => offsets.map((offset) => fixer.insertTextBeforeRange(
        [
            offset,
            offset,
        ],
        '\n',
    ));
}

export function isMemberNamed(node: Callee, name: string): node is MemberNode {
    return node.type === 'MemberExpression'
      && !node.computed
      && node.property.type === 'Identifier'
      && node.property.name === name;
}
