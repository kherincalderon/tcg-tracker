import type { Card, CardCategory, DeckEntry } from '../types'

export type CategoryGroup = {
  category: CardCategory
  entries: DeckEntry[]
  total: number
}

const CATEGORIES: readonly CardCategory[] = ['Pokemon', 'Trainer', 'Energy']

/** Añade una copia de la carta. Una carta nueva va al final del deck. */
export function addCopy(entries: DeckEntry[], card: Card): DeckEntry[] {
  if (!entries.some((entry) => entry.card.id === card.id)) {
    return [...entries, { card, count: 1 }]
  }

  return entries.map((entry) =>
    entry.card.id === card.id ? { ...entry, count: entry.count + 1 } : entry,
  )
}

/** Quita una copia de la carta. Al quitar la última, la carta sale del deck. */
export function removeCopy(entries: DeckEntry[], cardId: string): DeckEntry[] {
  return entries
    .map((entry) => (entry.card.id === cardId ? { ...entry, count: entry.count - 1 } : entry))
    .filter((entry) => entry.count > 0)
}

export function countCards(entries: DeckEntry[]): number {
  return entries.reduce((total, entry) => total + entry.count, 0)
}

/** Indica si dos listas tienen las mismas cartas y copias, sin importar el orden. */
export function sameEntries(a: DeckEntry[], b: DeckEntry[]): boolean {
  const counts = new Map(a.map((entry) => [entry.card.id, entry.count]))

  return a.length === b.length && b.every((entry) => counts.get(entry.card.id) === entry.count)
}

/** Devuelve siempre los tres grupos, en orden fijo, aunque alguno esté vacío. */
export function groupByCategory(entries: DeckEntry[]): CategoryGroup[] {
  return CATEGORIES.map((category) => {
    const group = entries.filter((entry) => entry.card.category === category)

    return { category, entries: group, total: countCards(group) }
  })
}
