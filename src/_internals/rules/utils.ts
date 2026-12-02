import type {
    Rule,
    SourceCode,
} from 'eslint';
import type {
    Node,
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
