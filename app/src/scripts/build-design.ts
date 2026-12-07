import { build, createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { mkdir, writeFile, readFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const id = process.argv[2];
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id || '')) throw Error('세션 UUID가 필요합니다.');
// An optional second argument builds one ticket option, for example `ticket-001/a`.
const sub = process.argv[3];
if (sub !== undefined && !/^ticket-\d{3}\/[abc]$/.test(sub)) throw Error('시안 폴더 이름이 올바르지 않습니다.');
const appRoot = fileURLToPath(new URL('../../../', import.meta.url));
const root = join(appRoot, '.generated', id, ...(sub ? sub.split('/') : []));
const sources = await Promise.all(['Preview.tsx', 'preview.css'].map(name => readFile(join(root, name))));
const hash = createHash('sha256').update(sources[0]).update(sources[1]).digest('hex');
await writeFile(join(root, 'index.html'), '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>화면 요소 시안</title></head><body><div id="root"></div><script type="module" src="/entry.tsx"></script></body></html>');
await writeFile(join(root, 'entry.tsx'), "import { createRoot } from 'react-dom/client'; import Preview from './Preview'; import './preview.css'; createRoot(document.getElementById('root')!).render(<Preview />);");
await writeFile(join(root, 'tsconfig.json'), JSON.stringify({ extends: relative(root, join(appRoot, 'tsconfig/app.json')), include: ['Preview.tsx', 'entry.tsx'] }));
const typecheck = spawnSync(process.execPath, [fileURLToPath(new URL('../../../node_modules/typescript/bin/tsc', import.meta.url)), '-p', join(root, 'tsconfig.json')], { encoding: 'utf8' });
if (typecheck.status !== 0) throw new Error(`시안 타입 검사 실패:\n${typecheck.stdout}${typecheck.stderr}`);
await mkdir(join(root, 'dist'), { recursive: true });
await build({ configFile: false, root, plugins: [viteSingleFile()], build: { outDir: 'dist', emptyOutDir: false } });
// A preview that type-checks can still throw while rendering and reach the user as an empty page, so render it once.
// After the build on purpose: a dev server sets NODE_ENV, which would turn the build into a development build.
const vite = await createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { default: Preview } = await vite.ssrLoadModule('/Preview.tsx');
  if (!renderToString(createElement(Preview))) throw new Error('아무것도 그려지지 않습니다.');
} catch (error) {
  throw new Error(`시안 그리기 실패: ${(error as Error).message}\n화면을 그리는 동안에는 window나 document를 쓰지 말고 useEffect 안에서 쓰세요.`);
} finally { await vite.close(); }
await rename(join(root, 'dist/index.html'), join(root, 'preview.html'));
await writeFile(join(root, 'preview.sha256'), hash);
console.log(`시안 빌드 완료: ${join(root, 'preview.html')}`);
