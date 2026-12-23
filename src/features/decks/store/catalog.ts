import { create } from 'zustand'

import { idbGet, idbSet } from '@/shared/lib/idb'

import type { Catalog } from '../types'
import { parseStandardResponse, STANDARD_QUERY, TCGDEX_URL } from '../utils/tcgdex'

const CATALOG_KEY = 'catalog:v1'
const TIMEOUT_MS = 60_000

type CatalogState = {
  catalog: Catalog | null
  isLoading: boolean
  /** La última descarga ha fallado. El catálogo anterior, si lo había, se conserva. */
  hasError: boolean
  /** Usa el catálogo guardado y, si no hay ninguno, lo descarga. Sirve también para reintentar. */
  load: () => Promise<void>
  /** Vuelve a descargar el catálogo. */
  update: () => Promise<void>
}

async function download(): Promise<Catalog> {
  const response = await fetch(TCGDEX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: STANDARD_QUERY }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`TCGdex ha respondido ${response.status}.`)

  return {
    cards: parseStandardResponse(await response.json()),
    downloadedAt: new Date().toISOString(),
  }
}

async function readSaved(): Promise<Catalog | null> {
  try {
    return ((await idbGet(CATALOG_KEY)) as Catalog | undefined) ?? null
  } catch {
    // Sin acceso a IndexedDB se trata como si no hubiera catálogo.
    return null
  }
}

async function downloadAndSave(): Promise<Catalog> {
  const catalog = await download()

  try {
    await idbSet(CATALOG_KEY, catalog)
  } catch {
    // Si no se puede guardar, el catálogo sirve igualmente hasta cerrar la app.
  }

  return catalog
}

export const useCatalogStore = create<CatalogState>()((set, get) => {
  /** Evita dos cargas a la vez y deja el estado coherente si algo falla. */
  const run = async (getCatalog: () => Promise<Catalog>) => {
    if (get().isLoading) return

    set({ isLoading: true, hasError: false })

    try {
      set({ catalog: await getCatalog(), isLoading: false })
    } catch {
      set({ isLoading: false, hasError: true })
    }
  }

  return {
    catalog: null,
    isLoading: false,
    hasError: false,
    load: async () => {
      if (get().catalog) return

      await run(async () => (await readSaved()) ?? downloadAndSave())
    },
    update: () => run(downloadAndSave),
  }
})
