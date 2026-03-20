import React from 'react'
import ReactDOM from 'react-dom'

import { logger } from '@axon-enterprise/telemetry'

declare const ASSISTANT_REMOTE_URL: string

type RemoteComponentModule = {
  default: React.ComponentType
}

type RemoteContainer = {
  get: (module: string) => Promise<() => RemoteComponentModule>
  init: (shareScope: Record<string, unknown>) => Promise<void>
}

/**
 * Pre-populates `globalThis.__federation_shared__` with the host's React and
 * ReactDOM **before** the remote ES module is imported.
 *
 * vite-plugin-federation remotes resolve shared dependencies during module
 * evaluation via `importShared()`, which reads from
 * `globalThis.__federation_shared__[scope][packageName][version]`.
 *
 * If the shared scope isn't populated before the remote's module graph
 * evaluates, the remote falls back to its own bundled React — resulting in
 * two React instances and the classic "useState is null" hooks error.
 *
 * Each entry needs TWO formats to satisfy different code paths in the plugin:
 *
 * - `lib`: The actual module object (e.g. `React`). The `importShared` fast
 *   path does `if (entry.lib) return entry.lib`, so this must be the real
 *   module, NOT a wrapper function.
 *
 * - `get`: A factory-returning function: `() => Promise<() => Module>`.
 *   Other code paths do `const factory = await entry.get(); factory()` and
 *   expect `get` to resolve to a callable factory, not the module directly.
 */
function preSeedFederationSharedScope() {
  const g = globalThis as Record<string, unknown>

  if (!g.__federation_shared__) {
    g.__federation_shared__ = {}
  }

  const federation = g.__federation_shared__ as Record<string, Record<string, Record<string, unknown>>>

  if (!federation.default) {
    federation.default = {}
  }

  const scope = federation.default
  const reactVersion = React.version
  const reactDomVersion = (ReactDOM as unknown as { version: string }).version

  scope.react = scope.react || {}
  scope.react[reactVersion] = {
    lib: React,
    get: () => Promise.resolve(() => React),
    loaded: true,
    from: 'host',
  }

  scope['react-dom'] = scope['react-dom'] || {}
  scope['react-dom'][reactDomVersion] = {
    lib: ReactDOM,
    get: () => Promise.resolve(() => ReactDOM),
    loaded: true,
    from: 'host',
  }
}

/**
 * Builds a Module Federation-compatible share scope object for the `init` call.
 */
function buildShareScope() {
  return {
    react: {
      [React.version]: {
        lib: React,
        get: () => Promise.resolve(() => React),
        loaded: true,
        from: 'host',
      },
    },
    'react-dom': {
      [(ReactDOM as unknown as { version: string }).version]: {
        lib: ReactDOM,
        get: () => Promise.resolve(() => ReactDOM),
        loaded: true,
        from: 'host',
      },
    },
  }
}

/**
 * Returns the assistant remote entry URL.
 */
function getRemoteUrl(): string {
  const runtimeUrl = ((window as unknown as Record<string, unknown>).__ASSISTANT_REMOTE_URL__ as string) || ''
  return runtimeUrl || ASSISTANT_REMOTE_URL
}

let loadPromise: Promise<React.ComponentType> | null = null

/**
 * Loads an ES module from a URL using a dynamic `<script type="module">`.
 *
 * This bypasses Webpack 4's compile-time interception of `import()` expressions
 * without relying on `new Function` (which requires CSP `unsafe-eval`).
 *
 * The inline module script uses a static `import` statement (invisible to
 * Webpack since it's injected at runtime), stashes the module on a temporary
 * global, and signals completion via a CustomEvent.
 */
function importModule(url: string): Promise<RemoteContainer> {
  return new Promise((resolve, reject) => {
    const key = `__assistant_remote_${Date.now()}`

    const cleanup = () => {
      globalThis.removeEventListener(key, onReady)
      delete (globalThis as Record<string, unknown>)[key]
      script.remove()
    }

    const onReady = () => {
      const container = (globalThis as Record<string, unknown>)[key] as RemoteContainer
      cleanup()
      resolve(container)
    }

    globalThis.addEventListener(key, onReady)

    const script = document.createElement('script')
    script.type = 'module'
    script.textContent = [
      `import * as container from "${url}";`,
      `globalThis["${key}"] = container;`,
      `globalThis.dispatchEvent(new CustomEvent("${key}"));`,
    ].join('\n')

    script.onerror = () => {
      cleanup()
      reject(new Error(`Failed to load remote module: ${url}`))
    }

    document.head.appendChild(script)
  })
}

/**
 * Dynamically loads the assistant remote component.
 *
 * The assistant team exposes their app as an ES module (remoteEntry.js) built
 * with @originjs/vite-plugin-federation. The module exports `get` and `init`
 * which form a Module Federation-compatible container interface.
 *
 * 1. Pre-seed `globalThis.__federation_shared__` so the remote's `importShared`
 *    calls find the host's React during module evaluation.
 * 2. `import()` the remote entry (native ES module load).
 * 3. Call `init()` to formally register the share scope (belt-and-suspenders).
 * 4. Call `get('./AxonAssistant')` to retrieve the exposed component.
 *
 * The result is cached so the module is only loaded once.
 */
export function loadRemoteComponent(): Promise<React.ComponentType> {
  if (loadPromise) return loadPromise

  const sandboxMock = (window as Record<string, unknown>).__SANDBOX_MOCK_COMPONENT__ as React.ComponentType | undefined
  if (sandboxMock) {
    loadPromise = Promise.resolve(sandboxMock)
    return loadPromise
  }

  // Seed the shared scope BEFORE importing the remote so its module graph
  // picks up the host's React during evaluation.
  preSeedFederationSharedScope()

  const remoteUrl = getRemoteUrl()

  loadPromise = importModule(remoteUrl)
    .then(container => {
      if (!container || typeof container.init !== 'function' || typeof container.get !== 'function') {
        throw new Error('Assistant remote module does not export a valid federation container (expected get/init)')
      }

      return Promise.resolve(container.init(buildShareScope())).then(() => container.get('./AxonAssistant'))
    })
    .then(factory => {
      const module = factory()
      return module.default
    })
    .catch(err => {
      logger.errorThrowable(`[assistant] Failed to load remote component from ${remoteUrl}`, err)
      // Reset so a retry is possible
      loadPromise = null
      throw err
    })

  return loadPromise
}
