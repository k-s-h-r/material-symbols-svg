import { once } from 'node:events';
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import type { Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import metro from 'metro';
import { BASE_ICONS, toKebabCase } from '../dev-icons.ts';

type Mode = 'none' | 'root' | 'deep';
type Timings = { initial: number; first: number; text: number; icon: number | null };
type HmrModule = { sourceMappingURL: string; module: [number, string] };
type HmrMessage =
  | { type: 'bundle-registered' | 'update-start' | 'update-done' }
  | { type: 'error'; body: { message: string } }
  | { type: 'update'; body: { isInitialUpdate: boolean; added: HmrModule[]; modified: HmrModule[] } };

const pkg = '@material-symbols-svg/react-native';
const initialLabel = 'native-hmr-initial';
const metroRequire = createRequire(import.meta.resolve('metro'));
const runtimeRoot = dirname(metroRequire.resolve('metro-runtime/package.json'));

function source(mode: Mode, label: string, replacement: string = BASE_ICONS[BASE_ICONS.length - 1]): string {
  const names = mode === 'none' ? [] : [...BASE_ICONS.slice(0, -1), replacement];
  const imports = mode === 'root'
    ? `import { ${names.join(', ')} } from '${pkg}';`
    : names.map(name => `import { ${name} } from '${pkg}/icons/${toKebabCase(name)}';`).join('\n');
  return `${imports}\nexport default { text: ${JSON.stringify(label)}, icons: [${names.join(', ')}] };\n`;
}

function waitForHmr(
  socket: WebSocket,
  step: string,
  matches?: (message: HmrMessage) => boolean,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const { signal } = controller;
    const timeout = setTimeout(() => finish(new Error(`Metro HMR timed out during ${step}`)), 30_000);
    function finish(error?: Error, received = performance.now()): void {
      clearTimeout(timeout);
      controller.abort();
      if (error) reject(error);
      else resolve(received);
    }
    socket.addEventListener('error', () => finish(new Error(`Metro HMR socket failed during ${step}`)), { signal });
    socket.addEventListener('close', () => finish(new Error(`Metro HMR socket closed during ${step}`)), { signal });
    if (!matches) {
      socket.addEventListener('open', () => finish(), { signal });
      return;
    }
    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const received = performance.now();
      try {
        const message = JSON.parse(event.data) as HmrMessage;
        if (message.type === 'error') throw new Error(message.body.message);
        if (matches(message)) finish(undefined, received);
      } catch (error) {
        finish(new Error(`Metro HMR failed during ${step}: ${String(error)}`));
      }
    }, { signal });
  });
}

export async function measureNative(mode: Mode, replacement: string): Promise<Timings> {
  const root = resolve('packages/react-native');
  const projectRoot = await mkdtemp(join(await realpath(tmpdir()), 'icon-native-hmr-'));
  try {
    const entry = join(projectRoot, 'entry.js');
    const emptyModulePath = join(projectRoot, 'empty.js');
    await writeFile(entry, source(mode, initialLabel));
    await writeFile(emptyModulePath, '');
    const config = await metro.loadConfig({ cwd: projectRoot }, {
      projectRoot,
      watchFolders: mode === 'none' ? [runtimeRoot] : [runtimeRoot, root],
      maxWorkers: 3,
      cacheStores: [],
      reporter: { update() {} },
      resolver: {
        useWatchman: false,
        unstable_enablePackageExports: true,
        unstable_conditionNames: ['import'],
        extraNodeModules: { 'metro-runtime': runtimeRoot, [pkg]: root },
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
    });
    const metroMiddleware = await metro.createConnectMiddleware(
      { ...config, fileMapCacheDirectory: projectRoot },
      { watch: true, waitForBundler: true },
    );
    const server = createServer((request, response) => metroMiddleware.middleware(request, response, () => {
      response.writeHead(404).end();
    }));
    metroMiddleware.attachHmrServer(server);
    const connections = new Set<Socket>();
    server.on('connection', socket => {
      connections.add(socket);
      socket.once('close', () => connections.delete(socket));
    });
    try {
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const address = server.address();
      if (!address || typeof address === 'string') throw new Error('Metro did not open a TCP port');
      const host = `127.0.0.1:${address.port}`;
      const url = `http://${host}/entry.bundle?platform=ios&dev=true&minify=false`;
      const start = performance.now();
      const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      const bundle = await response.text();
      const initial = Math.round(performance.now() - start);
      if (!response.ok) throw new Error(`Metro initial bundle failed (${response.status}): ${bundle}`);
      if (!bundle.includes(initialLabel)) throw new Error('Metro initial bundle is missing the entry');

      const socket = new WebSocket(`ws://${host}/hot`);
      try {
        await waitForHmr(socket, 'connecting');
        const registered = waitForHmr(socket, 'registering the entry', message => message.type === 'bundle-registered');
        socket.send(JSON.stringify({ type: 'register-entrypoints', entryPoints: [url] }));
        await registered;

        async function edit(label: string, icon?: string): Promise<number> {
          const contents = source(mode, label, icon);
          const updated = waitForHmr(socket, icon ? `swapping ${icon}` : `saving ${label}`, message => {
            if (message.type !== 'update' || message.body.isInitialUpdate) return false;
            const changed = message.body.modified.find(file => new URL(file.sourceMappingURL).pathname === '/entry.map');
            if (!changed) return false;
            if (!changed.module[1].includes(label) || (icon && !changed.module[1].includes(icon))) {
              throw new Error('Metro delivered an entry with stale text or icon imports');
            }
            if (icon && mode === 'deep' && !message.body.added.some(file =>
              new URL(file.sourceMappingURL).pathname.endsWith(`/icons/${toKebabCase(icon)}.map`))) {
              throw new Error(`Metro did not deliver the new ${icon} module`);
            }
            return true;
          });
          const written = performance.now();
          const [received] = await Promise.all([updated, writeFile(entry, contents)]);
          return Math.round(received - written);
        }
        const first = await edit('native-hmr-first');
        const text = await edit('native-hmr-text');
        const icon = mode === 'none' ? null : await edit('native-hmr-text', replacement);
        return { initial, first, text, icon };
      } finally {
        socket.close();
      }
    } finally {
      for (const connection of connections) connection.destroy();
      if (server.listening) await new Promise<void>(resolve => server.close(() => resolve()));
      await metroMiddleware.end();
    }
  } finally {
    await rm(projectRoot, { recursive: true, force: true });
  }
}
