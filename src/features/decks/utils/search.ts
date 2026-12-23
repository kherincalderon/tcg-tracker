import type { Card } from '../types'

export const MIN_QUERY_LENGTH = 2
export const MAX_RESULTS = 60

export type SearchResult = {
  cards: Card[]
  /** Hay más coincidencias que las devueltas. */
  hasMore: boolean
}

/**
 * Ignora mayúsculas y acentos. También iguala el apóstrofo tipográfico, que escriben algunos
 * teclados móviles, con el recto que usa TCGdex.
 */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").toLowerCase()
}

/** Busca por nombre y devuelve las coincidencias en el orden del catálogo. */
export function searchCards(cards: Card[], query: string): SearchResult {
  const needle = normalize(query.trim())
  if (needle.length < MIN_QUERY_LENGTH) return { cards: [], hasMore: false }

  const matches = cards.filter((card) => normalize(card.name).includes(needle))

  return { cards: matches.slice(0, MAX_RESULTS), hasMore: matches.length > MAX_RESULTS }
}
