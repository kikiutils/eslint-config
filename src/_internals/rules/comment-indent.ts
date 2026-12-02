import type { Rule } from 'eslint';

const closingPunctuators = new Set([
    ')',
    ']',
    '}',
]);

const openingPunctuators = new Set([
    '(',
    '[',
    '{',
]);

export const commentIndent: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        const getIndent = (line: number) => /^[\t ]*/.exec(sourceCode.lines[line - 1]!)![0];

        return {
            Program() {
                const comments = sourceCode.getAllComments();
                for (let index = 0; index < comments.length;) {
                    const firstIndex = index++;
                    const first = comments[firstIndex]!;
                    const opening = sourceCode.getTokenBefore(first, { includeComments: true });
                    if (opening?.type !== 'Punctuator' || !openingPunctuators.has(opening.value)) continue;
                    const next = sourceCode.getTokenAfter(first);
                    if (!next) break;
                    while (index < comments.length && comments[index]!.range![0] < next.range[0]) index++;
                    if (closingPunctuators.has(next.value) || comments[index - 1]!.loc!.end.line === next.loc.start.line) continue;

                    // Only comments after the last blank line can take the following code's indentation.
                    let lastBlank = next.loc.start.line - 1;
                    while (lastBlank > first.loc!.end.line && sourceCode.lines[lastBlank - 1]!.trim()) lastBlank--;
                    const expected = getIndent(next.loc.start.line);
                    let previousEnd = opening.loc.end.line;
                    for (let position = firstIndex; position < index; position++) {
                        const comment = comments[position]!;
                        const { end, start } = comment.loc!;
                        if (start.line === previousEnd) break;
                        previousEnd = end.line;
                        if (end.line < lastBlank) continue;
                        const indent = getIndent(start.line);
                        if (indent === expected) continue;
                        context.report({
                            // Shift continuation lines with the opening line of a block comment.
                            * fix(fixer) {
                                for (let line = start.line; line <= end.line; line++) {
                                    if (!sourceCode.lines[line - 1]!.startsWith(indent)) continue;
                                    const offset = sourceCode.getIndexFromLoc({
                                        column: 0,
                                        line,
                                    });

                                    yield fixer.replaceTextRange(
                                        [
                                            offset,
                                            offset + indent.length,
                                        ],
                                        expected,
                                    );
                                }
                            },
                            loc: comment.loc!,
                            messageId: 'align',
                        });
                    }
                }
            },
        };
    },
    meta: {
        docs: { description: 'Align comments after an opening bracket with the code that follows them.' },
        fixable: 'whitespace',
        messages: { align: 'Indent this comment like the code that follows it.' },
        schema: [],
        type: 'layout',
    },
};
