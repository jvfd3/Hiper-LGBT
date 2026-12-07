import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build works at https://<user>.github.io/<repo>/
  base: './',
  // The Biscoito image lives at the repository root.
  server: { fs: { allow: ['..'] } },
  // Three.js alone is ~500 kB; that's expected.
  build: { chunkSizeWarningLimit: 700 },
});
