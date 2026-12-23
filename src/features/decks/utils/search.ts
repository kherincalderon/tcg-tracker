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

/**
 * Busca por nombre. Devuelve primero los nombres que empiezan por lo escrito y después el resto,
 * cada grupo en orden alfabético.
 */
export function searchCards(cards: Card[], query: string): SearchResult {
  const needle = normalize(query.trim())
  if (needle.length < MIN_QUERY_LENGTH) return { cards: [], hasMore: false }

  const matches = cards
    .map((card) => ({ card, name: normalize(card.name) }))
    .filter(({ name }) => name.includes(needle))
    .sort(
      (a, b) =>
        Number(b.name.startsWith(needle)) - Number(a.name.startsWith(needle)) ||
        a.name.localeCompare(b.name, 'en'),
    )
    .map(({ card }) => card)

  return { cards: matches.slice(0, MAX_RESULTS), hasMore: matches.length > MAX_RESULTS }
}
