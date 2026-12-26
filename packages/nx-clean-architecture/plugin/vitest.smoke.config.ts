import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/nx-clean-architecture/plugin/tests/workspace/**/*.spec.ts'],
    testTimeout: 600_000,
  },
});
