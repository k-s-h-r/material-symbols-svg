import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import { createServer, type ViteDevServer } from 'vite';
import type { Framework } from '../frameworks.ts';

export async function measureVite(
  framework: Exclude<Framework, 'react-native'>,
  source: string,
): Promise<{ ms: number; files: string[] }> {
  const packageRoot = resolve('packages', framework);
  const root = await mkdtemp(join(packageRoot, '.dev-perf-'));
  let server: ViteDevServer | undefined;
  try {
    await writeFile(join(root, 'entry.mjs'), source);
    server = await createServer({
      root,
      configFile: framework === 'svelte' || framework === 'astro' ? join(packageRoot, 'vitest.config.ts') : false,
      cacheDir: join(root, '.vite'),
      logLevel: 'error',
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      optimizeDeps: { noDiscovery: true, include: [] },
      ssr: { noExternal: [`@material-symbols-svg/${framework}`] },
    });

    const start = performance.now();
    const imported = await server.ssrLoadModule('/entry.mjs');
    const ms = performance.now() - start;
    const icons: unknown = imported.default;
    if (!Array.isArray(icons) || icons.length === 0 || icons.some((icon: unknown) => icon == null)) {
      throw new Error(`${framework}: Vite SSR import did not return all requested icons`);
    }

    const files: string[] = [];
    for (const [file, modules] of server.environments.ssr.moduleGraph.fileToModulesMap) {
      if (isAbsolute(file) && [...modules].some((module) => module.transformResult)) files.push(file);
    }
    return { ms, files };
  } finally {
    try {
      await server?.close();
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }
}
