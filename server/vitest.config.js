import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // The first run downloads a MongoDB binary, which can be slow.
    hookTimeout: 300_000,
    testTimeout: 30_000,
  },
});
