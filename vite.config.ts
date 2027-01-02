import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const here = path.dirname(fileURLToPath(import.meta.url));
const stub = path.resolve(here, 'src/utils/empty.ts');

// One self-contained HTML file: it opens by double-click, with no server and no internet.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    // Optional jsPDF helpers for HTML and SVG input. The reports never use them.
    alias: { html2canvas: stub, dompurify: stub, canvg: stub },
  },
  build: { chunkSizeWarningLimit: 5000 },
});
