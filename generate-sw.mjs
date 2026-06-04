import { generateSW } from 'workbox-build';

const { count, size } = await generateSW({
  swDest: 'dist/sw.js',
  globDirectory: 'dist',
  globPatterns: ['**/*.{js,css,html,ico,png,svg,json,webmanifest}'],
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
});

console.log(`Generated sw.js: ${count} files precached (${(size / 1024).toFixed(1)} KB)`);
