import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import metro from 'metro';

export async function measureMetro(source: string): Promise<{ ms: number; files: string[] }> {
  const root = resolve('packages/react-native');
  const projectRoot = await mkdtemp(join(tmpdir(), 'icon-metro-'));
  try {
    const entry = join(projectRoot, 'entry.js');
    const emptyModulePath = join(projectRoot, 'empty.js');
    await writeFile(entry, source);
    await writeFile(emptyModulePath, '');
    const server = await metro.runMetro({
      projectRoot,
      watchFolders: [projectRoot, root],
      maxWorkers: 3,
      cacheStores: [],
      reporter: { update() {} },
      resolver: {
        useWatchman: false,
        unstable_enablePackageExports: true,
        unstable_conditionNames: ['import'],
        extraNodeModules: { '@material-symbols-svg/react-native': root },
        emptyModulePath,
        resolveRequest(context, name, platform) {
          if (name === 'react' || name === 'react-native-svg') return { type: 'empty' };
          return context.resolveRequest(context, name, platform);
        },
      },
      transformer: {
        getTransformOptions: async () => ({
          transform: { experimentalImportSupport: true, inlineRequires: false },
        }),
      },
    }, { watch: false, waitForBundler: true });
    try {
      const start = performance.now();
      const graph = await server.getBundler().getDependencies([entry], {
        dev: true, hot: true, minify: false, platform: 'ios', type: 'module',
        unstable_transformProfile: 'default',
      }, {});
      const ms = performance.now() - start;
      await build({
        stdin: { contents: source, resolveDir: root },
        bundle: true,
        write: false,
        external: ['react', 'react-native-svg'],
        logLevel: 'silent',
      });
      return { ms, files: [...graph.keys()] };
    } finally {
      await server.end();
    }
  } finally {
    await rm(projectRoot, { recursive: true, force: true });
  }
}
