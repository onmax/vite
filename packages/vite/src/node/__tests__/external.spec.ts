import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { PartialEnvironment } from '../baseEnvironment'
import { resolveConfig } from '../config'
import { createIsConfiguredAsExternal } from '../external'

describe('createIsConfiguredAsExternal', () => {
  test('default', async () => {
    const isExternal = await createIsExternal()
    expect(isExternal('@vitejs/cjs-ssr-dep')).toBe(false)
  })

  test('force external', async () => {
    const isExternal = await createIsExternal(true)
    expect(isExternal('@vitejs/cjs-ssr-dep')).toBe(true)
  })

  test('shares the package cache of the config', async () => {
    const resolvedConfig = await createConfig(true)
    const isExternal = createIsConfiguredAsExternal(
      new PartialEnvironment('ssr', resolvedConfig),
    )
    expect(isExternal('@vitejs/cjs-ssr-dep')).toBe(true)
    expect(
      [...resolvedConfig.packageCache.values()].some(
        (pkg) => pkg.data.name === '@vitejs/cjs-ssr-dep',
      ),
    ).toBe(true)
  })
})

async function createConfig(external?: true) {
  return resolveConfig(
    {
      configFile: false,
      root: fileURLToPath(new URL('./', import.meta.url)),
      resolve: { external },
    },
    'serve',
  )
}

async function createIsExternal(external?: true) {
  const resolvedConfig = await resolveConfig(
    {
      configFile: false,
      root: fileURLToPath(new URL('./', import.meta.url)),
      resolve: { external },
    },
    'serve',
  )
  const environment = new PartialEnvironment('ssr', resolvedConfig)
  return createIsConfiguredAsExternal(environment)
}
