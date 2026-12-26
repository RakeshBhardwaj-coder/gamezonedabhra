import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

const STATIC_ENTRIES = [
  'account',
  'ads.txt',
  'app-ads.txt',
  'bladefight',
  'bladefight-privacy-policy.html',
  'bladefight-terms.html',
  'font',
  'icon',
  'img',
  'logo',
  'robots.txt',
  'sitemap.xml',
];

export default defineConfig(() => {
  const publicRoot = path.resolve(configDir, 'public');
  const outDir = path.resolve(configDir, 'dist');

  return {
    root: publicRoot,
    publicDir: false as const,
    plugins: [
      {
        name: 'copy-gamezone-static-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error || !fs.existsSync(outDir)) {
            return;
          }
          for (const entry of STATIC_ENTRIES) {
            const src = path.join(publicRoot, entry);
            const dest = path.join(outDir, entry);
            if (fs.existsSync(src)) {
              fs.cpSync(src, dest, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    build: {
      outDir,
      emptyOutDir: true,
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
