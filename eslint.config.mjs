import { antfu } from '@antfu/eslint-config';

// eslint-disable-next-line antfu/no-import-dist -- The repo lints itself with the built config.
import { createBaseConfigs } from './dist/base.js';

export default antfu(
    {
        type: 'lib',
        typescript: true,
    },
    createBaseConfigs(),
    {
        rules: {
            'node/no-unpublished-import': 'error',
            'ts/explicit-function-return-type': 'off',
        },
    },
);
