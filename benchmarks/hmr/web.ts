import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import type { Browser } from 'playwright-core';
import { createServer } from 'vite';
import { BASE_ICONS } from '../../scripts/dev-icons.ts';
import type { Framework } from '../../scripts/frameworks.ts';
import { importsFor, rendered, type Mode } from './common.ts';

type Web = Exclude<Framework, 'react-native'>;

const clients = {
  react: {
    extension: 'jsx',
    plugin: async () => (await import('@vitejs/plugin-react')).default(),
    mount: "import { createRoot } from 'react-dom/client'; createRoot(document.querySelector('#app')).render(<Toolbar />);",
  },
  vue: {
    extension: 'vue',
    plugin: async () => (await import('@vitejs/plugin-vue')).default(),
    mount: "import { createApp } from 'vue'; createApp(Toolbar).mount('#app');",
  },
  solid: {
    extension: 'jsx',
    plugin: async () => (await import('@solidjs/vite-plugin')).default(),
    mount: "import { render } from '@solidjs/web'; render(() => <Toolbar />, document.querySelector('#app'));",
  },
  svelte: {
    extension: 'svelte',
    plugin: async () => (await import('@sveltejs/vite-plugin-svelte')).svelte(),
    mount: "import { mount } from 'svelte'; mount(Toolbar, { target: document.querySelector('#app') });",
  },
};

function component(framework: Web, mode: Mode, label: string, icons: string[]): string {
  const imports = importsFor(`@material-symbols-svg/${framework}`, mode, icons);
  const body = `<main><span>${label}</span>${icons.map(name => `<${name} />`).join('')}</main>`;
  switch (framework) {
    case 'astro': return `---\n${imports}\n---\n${body}`;
    case 'vue': return `<script setup>\n${imports}\n</script>\n<template>${body}</template>`;
    case 'svelte': return `<script>\n${imports}\n</script>\n${body}`;
    case 'react':
    case 'solid': return `${imports}\nexport default function Toolbar() { return ${body}; }`;
  }
}

async function start(root: string, framework: Web, source: string, exclude: boolean) {
  const host = '127.0.0.1';
  await writeFile(join(root, 'package.json'), '{"private":true,"type":"module"}');
  if (framework === 'astro') {
    const { dev } = await import('astro');
    const file = join(root, 'src/pages/index.astro');
    await mkdir(join(root, 'src/pages'), { recursive: true });
    await writeFile(file, source);
    const astro = await dev({
      root, server: { host, port: 0 }, logLevel: 'error', devToolbar: { enabled: false },
      vite: { ssr: { noExternal: ['@material-symbols-svg/astro'] } },
    });
    return { file, url: `http://${host}:${astro.address.port}`, stop: () => astro.stop() };
  }

  const { extension, plugin, mount } = clients[framework];
  const file = join(root, 'Toolbar.' + extension);
  await writeFile(file, source);
  const entry = extension === 'jsx' ? 'main.jsx' : 'main.js';
  await writeFile(join(root, entry), `import Toolbar from './Toolbar.${extension}';\n${mount}`);
  await writeFile(join(root, 'index.html'), `<div id="app"></div><script type="module" src="/${entry}"></script>`);
  const server = await createServer({
    root, configFile: false, logLevel: 'error', cacheDir: join(root, '.vite'),
    plugins: [await plugin()], server: { host, port: 0 },
    optimizeDeps: exclude ? { exclude: ['@material-symbols-svg/svelte'] } : undefined,
  });
  await server.listen();
  return { file, url: server.resolvedUrls!.local[0], stop: () => server.close() };
}

export async function measureWeb(browser: Browser, work: string, framework: Web, trial: Mode | 'deep-excluded', replacement: string) {
  const mode = trial === 'deep-excluded' ? 'deep' : trial;
  const root = await mkdtemp(join(work, framework + '-'));
  const icons = mode === 'none' ? [] : [...BASE_ICONS];
  const page = await browser.newPage();
  let step = 'initial';
  const errors: { step: string; message: string }[] = [];
  page.on('pageerror', error => errors.push({ step, message: error.message }));
  page.setDefaultTimeout(60000);
  const server = await start(root, framework, component(framework, mode, 'initial', icons), trial === 'deep-excluded');
  try {
    const startTime = performance.now();
    const response = await page.goto(server.url, { waitUntil: 'commit' });
    assert.equal(response?.status(), 200);
    await rendered(page, 'initial', icons);
    const initial = Math.round(performance.now() - startTime);
    const reloads: string[] = [];
    await delay(350);
    async function edit(key: string, label: string, names: string[]) {
      step = key;
      const origin = await page.evaluate(() => performance.timeOrigin);
      const source = component(framework, mode, label, names);
      const start = performance.now();
      await writeFile(server.file, source);
      await rendered(page, label, names);
      const ms = Math.round(performance.now() - start);
      const updated = await page.evaluate(() => performance.timeOrigin);
      await delay(350);
      await rendered(page, label, names);
      if (await page.evaluate(() => performance.timeOrigin) !== updated) {
        throw new Error('Late page reload after ' + key);
      }
      if (updated !== origin) reloads.push(key);
      return ms;
    }
    const first = await edit('first', 'first edit', icons);
    const text = await edit('text', 'second edit', icons);
    const icon = mode === 'none' ? null : await edit('icon', 'second edit', [...icons.slice(0, -1), replacement]);
    return { initial, first, text, icon, reloads, errors };
  } catch (error) {
    console.error({ framework, mode, step, errors });
    throw error;
  } finally {
    await page.close();
    await server.stop();
    await rm(root, { recursive: true, force: true });
  }
}
