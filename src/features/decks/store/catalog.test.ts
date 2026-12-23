import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { idbGet, idbSet } from '@/shared/lib/idb'

import type { Catalog } from '../types'
import { useCatalogStore } from './catalog'

vi.mock('@/shared/lib/idb', () => ({
  idbGet: vi.fn<(key: string) => Promise<unknown>>(),
  idbSet: vi.fn<(key: string, value: unknown) => Promise<void>>(),
}))

const rawCard = (id: string, setId = 'sv06') => ({
  id,
  localId: '001',
  name: id,
  category: 'Pokemon',
  image: null,
  rarity: 'Common',
  stage: 'Basic',
  energyType: null,
  set: { id: setId, name: 'Set' },
})

const okResponse = () =>
  Response.json({
    data: {
      H: [rawCard('h')],
      I: [rawCard('i')],
      J: [rawCard('j')],
      sve: [rawCard('sve-001', 'sve')],
      mee: [rawCard('mee-001', 'mee')],
    },
  })

const saved: Catalog = { cards: [], downloadedAt: '2026-01-01T00:00:00.000Z' }

const fetchMock = vi.fn<typeof fetch>()
const store = () => useCatalogStore.getState()

beforeEach(() => {
  useCatalogStore.setState({ catalog: null, isLoading: false, hasError: false })
  vi.mocked(idbGet).mockReset().mockResolvedValue(undefined)
  vi.mocked(idbSet).mockReset().mockResolvedValue()
  fetchMock.mockReset().mockImplementation(() => Promise.resolve(okResponse()))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('load', () => {
  it('descarga y guarda el catálogo la primera vez', async () => {
    const loading = store().load()

    expect(store().isLoading).toBe(true)

    await loading

    expect(store()).toMatchObject({ isLoading: false, hasError: false })
    expect(store().catalog?.cards).toHaveLength(5)
    expect(idbSet).toHaveBeenCalledExactlyOnceWith('catalog:v1', store().catalog)
  })

  it('usa el catálogo guardado sin pedir nada a TCGdex', async () => {
    vi.mocked(idbGet).mockResolvedValue(saved)

    await store().load()

    expect(store().catalog).toEqual(saved)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('no vuelve a leer ni a descargar si ya está en memoria', async () => {
    await store().load()
    await store().load()

    expect(idbGet).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('no lanza dos descargas a la vez', async () => {
    await Promise.all([store().load(), store().load(), store().update()])

    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it.each([
    ['no hay conexión', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['el servidor falla', () => Promise.resolve(new Response('', { status: 500 }))],
    ['la respuesta no se entiende', () => Promise.resolve(Response.json({ data: null }))],
  ])('marca el error si %s y permite reintentar', async (_, fail) => {
    fetchMock.mockImplementationOnce(fail)

    await store().load()

    expect(store()).toMatchObject({ catalog: null, isLoading: false, hasError: true })
    expect(idbSet).not.toHaveBeenCalled()

    await store().load()

    expect(store().hasError).toBe(false)
    expect(store().catalog?.cards).toHaveLength(5)
  })

  it('descarga aunque IndexedDB no se pueda leer ni escribir', async () => {
    vi.mocked(idbGet).mockRejectedValue(new Error('bloqueado'))
    vi.mocked(idbSet).mockRejectedValue(new Error('sin espacio'))

    await store().load()

    expect(store().hasError).toBe(false)
    expect(store().catalog?.cards).toHaveLength(5)
  })
})

describe('update', () => {
  it('sustituye el catálogo por uno nuevo', async () => {
    useCatalogStore.setState({ catalog: saved })

    await store().update()

    expect(store().catalog?.cards).toHaveLength(5)
    expect(store().catalog?.downloadedAt).not.toBe(saved.downloadedAt)
    expect(idbSet).toHaveBeenCalledOnce()
  })

  it('conserva el catálogo anterior si falla', async () => {
    useCatalogStore.setState({ catalog: saved })
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await store().update()

    expect(store()).toMatchObject({ catalog: saved, hasError: true })
    expect(idbSet).not.toHaveBeenCalled()
  })
})
