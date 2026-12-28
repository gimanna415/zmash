import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  let outDir = 'dist';
  return {
    base: process.env.VITE_BASE || '/',
    build: {
      sourcemap: false,
      minify: 'esbuild' as const,
      cssMinify: true,
      rollupOptions: {
        output: {
          chunkFileNames: 'assets/[hash].js',
          entryFileNames: 'assets/[hash].js',
          assetFileNames: 'assets/[hash][extname]',
        },
      },
    },
    esbuild: {
      drop: ['console', 'debugger'] as ('console' | 'debugger')[],
      legalComments: 'none' as const,
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into outDir if referenced dynamically, removes
      // non-production chat attachments, minifies index.html, and writes
      // 404.html so SPA deep-link refreshes work on GitHub Pages.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        configResolved(config): void {
          outDir = config.build.outDir;
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, outDir);
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const chatAttachments = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(chatAttachments)) {
            fs.rmSync(chatAttachments, {recursive: true, force: true});
          }
          const indexPath = path.resolve(distDir, 'index.html');
          if (fs.existsSync(indexPath)) {
            const raw = fs.readFileSync(indexPath, 'utf8');
            const min = raw
              .replace(/<!--(?!\[if).*?-->/gs, '')
              .replace(/>\s+</g, '><')
              .replace(/\s{2,}/g, ' ')
              .trim();
            fs.writeFileSync(indexPath, min, 'utf8');
            fs.writeFileSync(path.resolve(distDir, '404.html'), min, 'utf8');
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
