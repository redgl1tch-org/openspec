import baseConfig from '<%= rootPrefix %>eslint.config.mjs';

export default [...baseConfig, { ignores: ['src/generated/**'] }];
