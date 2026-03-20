import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import path from 'path'

const root = __dirname
const pkgRoot = path.resolve(root, '..')

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      index: path.resolve(root, 'index.tsx'),
    },
    define: {
      ASSISTANT_API_BASE: JSON.stringify(''),
      ASSISTANT_REMOTE_URL: JSON.stringify(''),
    },
  },
  html: {
    template: path.resolve(root, 'index.html'),
  },
  resolve: {
    alias: {
      '@axon-enterprise/telemetry': path.resolve(root, 'stubs/telemetry.ts'),
    },
  },
  server: {
    port: 4002,
  },
  output: {
    cssModules: {
      auto: (resource: string) => resource.endsWith('.css') && !resource.includes('node_modules'),
      localIdentName: '[local]__[hash:6]',
    },
  },
  tools: {
    lightningcssLoader: false,
    postcss: config => {
      config.postcssOptions ||= {}
      config.postcssOptions.plugins ||= []
      config.postcssOptions.plugins.push(require('postcss-import')(), require('postcss-color-mod-function')())
    },
  },
})
