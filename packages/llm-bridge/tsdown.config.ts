import { defineConfig } from 'tsdown';

export default defineConfig({
  name: '@browser-hackz/llm-bridge',
  entry: './src/main.ts',
  outDir: 'build',
});
