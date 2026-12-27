import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Everything is inlined into one index.html, so the app can be hosted anywhere.
// The public website also gets the files in site/, such as its iPhone home screen icon.
export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: mode === 'site' ? 'site' : false,
  plugins: [
    react(),
    viteSingleFile(),
    mode === 'site' && {
      name: 'home-screen-icon',
      transformIndexHtml: () => [{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: 'icon.png' }, injectTo: 'head' as const }],
    },
  ],
}))
