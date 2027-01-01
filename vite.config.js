import { defineConfig } from 'vite';

// Lets .jsx files work without "import React". Without this the page is blank.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
});
