import type { Rule } from 'eslint';

// Breaking a line before this width never needs a wrap, so shorter lines, such as section labels or commented-out code, are not reported.
const wrapWidth = 80;

const cjkPattern = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/;
// A closing parenthesis is left out: commented-out code ends with one far more often than a sentence broken mid-way.
const continuationPattern = /[\p{L}\p{N},'"`，、]$/u;
// Including //# and //@ pragmas such as sourceMappingURL, which must stay on lines of their own.
const directivePattern = /^(?:[#@]|\s*(?:eslint[\s-]|@ts-|globals?\s|exported\s|istanbul\s|c8\s|v8\s|prettier-ignore|#(?:end)?region\b|\/))/;
// A line that starts with a label such as TODO: or SPDX-License-Identifier:, or with a tag such as @returns, begins an entry of its own.
const labelPattern = /^\s*(?:[A-Z][\w-]*(?:\([^)]*\))?:(?:\s|$)|@\w)/;
// Commented-out code that carries a comment of its own.
const nestedCommentPattern = /(?:^|\s)\/\/(?:\s|$)/;
const fullWidthPunctuationPattern = /[\u3000-\u303F\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65]/;
const listItemPattern = /^\s*(?:[-*+]|\d+[.)])\s/;
const sentenceEndPattern = /[!.:;?。！：；？][)"'`]?$/;
const trailingUrlPattern = /https?:\/\/\S+$/;

function getLeadingSpaces(text: string) {
    return text.length - text.trimStart().length;
}

function getWidth(text: string) {
    let width = 0;
    for (const char of text) width += char === '\t' ? 4 : cjkPattern.test(char) ? 2 : 1;
    return width;
}

export const noWrappedComment: Rule.RuleModule = {
    create(context) {
        const { sourceCode } = context;
        // Only line comments that start their own line: one after code describes that line.
        const getIndent = ({ column, line }: { column: number; line: number }) => {
            const before = sourceCode.lines[line - 1]!.slice(0, column);
            return before.trim() ? undefined : before;
        };

        return {
            Program() {
                const comments = sourceCode.getAllComments();
                const continues = (index: number) => {
                    const comment = comments[index]!;
                    const next = comments[index + 1];
                    if (comment.type !== 'Line' || next?.type !== 'Line' || next.loc!.start.line !== comment.loc!.end.line + 1) return false;
                    const indent = getIndent(comment.loc!.start);
                    if (indent === undefined || getIndent(next.loc!.start) !== indent) return false;
                    const text = comment.value.trimEnd();
                    const nextText = next.value;
                    if (!text.trim() || !nextText.trim() || directivePattern.test(text) || directivePattern.test(nextText)) return false;
                    if (labelPattern.test(nextText) || listItemPattern.test(nextText) || nestedCommentPattern.test(text) || nestedCommentPattern.test(nextText)) return false;
                    // A line that ends a sentence, such as one closing a quotation, does not continue it.
                    if (sentenceEndPattern.test(text)) return false;
                    // A deeper indent inside the comment is a code block or a list item's continuation.
                    if (getLeadingSpaces(text) !== getLeadingSpaces(nextText) || !continuationPattern.test(text) || trailingUrlPattern.test(text)) return false;
                    // CJK text can break after any character, so its first word is one character.
                    const nextWord = nextText.trim().split(/\s/)[0]!;
                    return getWidth(`${indent}//${text} ${cjkPattern.test(nextWord[0]!) ? nextWord[0] : nextWord}`) > wrapWidth;
                };

                for (const [index, comment] of comments.entries()) {
                    // The paragraph must end with a sentence: a short line after it is a label of its own, which a later fix pass, seeing the joined line, would otherwise absorb.
                    if (!continues(index) || (!sentenceEndPattern.test(comments[index + 1]!.value.trimEnd()) && !continues(index + 1))) continue;
                    const next = comments[index + 1]!;
                    const text = comment.value.trimEnd();
                    const nextText = next.value;
                    // CJK text has no spaces between words, and full-width punctuation carries its own spacing; CJK next to Latin text keeps a space.
                    const last = text.at(-1)!;
                    const first = nextText.trimStart()[0]!;
                    const separator = (cjkPattern.test(last) && cjkPattern.test(first)) || fullWidthPunctuationPattern.test(last) || fullWidthPunctuationPattern.test(first) ? '' : ' ';
                    context.report({
                        fix: (fixer) => fixer.replaceTextRange(
                            [
                                comment.range![0] + 2 + text.length,
                                next.range![0] + 2 + getLeadingSpaces(nextText),
                            ],
                            separator,
                        ),
                        loc: comment.loc!,
                        messageId: 'join',
                    });
                }
            },
        };
    },
    meta: {
        docs: { description: 'Keep each paragraph of a line comment on one line instead of breaking it by hand.' },
        fixable: 'whitespace',
        messages: { join: 'Join this comment with the next line; editors wrap long lines.' },
        schema: [],
        type: 'layout',
    },
};
