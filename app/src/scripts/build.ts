import { build } from 'vite';
import { copyFile, mkdir } from 'node:fs/promises';

await build({ configFile: 'tsconfig/vite.config.ts' });
await mkdir('dist/client', { recursive: true });
await Promise.all(['index.html'].map(async (name) => {
  await copyFile(`dist/client/${name}`, `dist/client/flow.html`);
  await copyFile(`dist/client/${name}`, `dist/client/browser.html`);
}));
await copyFile('src/client/specimen.css', 'dist/client/specimen.css');
