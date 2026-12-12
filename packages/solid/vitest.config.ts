import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { conditions: ['browser'] },
        ssr: { resolve: { conditions: ['browser'] }, noExternal: [/solid-js/, /@solidjs\//] },
        test: { name: 'dom', environment: 'jsdom', include: ['tests/icon.test.ts'] },
      },
      { test: { name: 'ssr', include: ['tests/ssr.test.ts'] } },
    ],
  },
});
