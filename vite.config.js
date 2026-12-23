import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const offlineBuild = Date.now().toString(36);
const offlineAssets = {
  name: 'cosmoszoom-offline-assets',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const paths = Object.keys(bundle).filter(name => /\.(?:js|css|woff2?|png|svg|webp)$/i.test(name));
    this.emitFile({ type: 'asset', fileName: 'offline-assets.json', source: JSON.stringify({
      build: offlineBuild, urls: ['/', '/manifest.webmanifest', '/cosmos-icon.svg', ...paths.map(name => '/' + name)],
    }) });
  },
};
export default defineConfig({
  logLevel: 'error', // Suppress warnings, only show errors
  define: { __CZ_OFFLINE_BUILD__: JSON.stringify(offlineBuild) },
  plugins: [
    base44({
      // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),
    react(),
    offlineAssets,
  ]
});
