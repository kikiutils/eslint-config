import {
    describe,
    it,
} from 'vitest';

import { createStyleFilesConfigs } from '../../src/style';
import { fixTwice } from '../_helpers/lint';

describe.concurrent('style file config factory', () => {
    it.for([
        {
            input: '.example{color:red}',
            output: '.example {\n    color: red;\n}\n',
            parser: 'css',
        },
        {
            input: '$color:red;.example{color:$color}',
            output: '$color: red;\n.example {\n    color: $color;\n}\n',
            parser: 'scss',
        },
    ])('should use the matching prettier parser and shared options to format $parser files', (
        {
            input,
            output,
            parser,
        },
        { expect },
    ) => {
        expect(fixTwice(input, createStyleFilesConfigs(), `fixture.${parser}`)).toEqual({
            messages: [],
            output,
            refixed: false,
        });
    });
});
