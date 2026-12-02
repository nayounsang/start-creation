import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  root: 'src',
  configFile: false,
  plugins: [viteSingleFile()],
  build: { outDir: '../dist/client', emptyOutDir: true },
});
