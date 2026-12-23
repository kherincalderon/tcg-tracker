import { describe, expect, it } from 'vitest'

import type { Card, DeckEntry } from '../types'
import { addCopy, countCards, groupByCategory, removeCopy, sameEntries } from './deck'

function card(id: string, category: Card['category'] = 'Pokemon'): Card {
  return {
    id,
    name: id,
    category,
    setId: 'sv06',
    setName: 'Twilight Masquerade',
    number: '1',
    image: null,
    rarity: null,
    stage: null,
    energyType: null,
  }
}

describe('addCopy', () => {
  it('añade una carta nueva al final con una copia', () => {
    const entries = addCopy(addCopy([], card('a')), card('b'))

    expect(entries).toEqual([
      { card: card('a'), count: 1 },
      { card: card('b'), count: 1 },
    ])
  })

  it('suma una copia a una carta que ya está, sin cambiar el orden', () => {
    const entries: DeckEntry[] = [
      { card: card('a'), count: 1 },
      { card: card('b'), count: 1 },
    ]

    expect(addCopy(entries, card('a'))).toEqual([
      { card: card('a'), count: 2 },
      { card: card('b'), count: 1 },
    ])
  })

  it('no modifica la lista original', () => {
    const entries: DeckEntry[] = [{ card: card('a'), count: 1 }]

    addCopy(entries, card('a'))

    expect(entries).toEqual([{ card: card('a'), count: 1 }])
  })
})

describe('removeCopy', () => {
  it('resta una copia', () => {
    const entries: DeckEntry[] = [{ card: card('a'), count: 2 }]

    expect(removeCopy(entries, 'a')).toEqual([{ card: card('a'), count: 1 }])
  })

  it('saca la carta del deck al quitar la última copia', () => {
    const entries: DeckEntry[] = [
      { card: card('a'), count: 1 },
      { card: card('b'), count: 3 },
    ]

    expect(removeCopy(entries, 'a')).toEqual([{ card: card('b'), count: 3 }])
  })

  it('deja el deck igual si la carta no está', () => {
    const entries: DeckEntry[] = [{ card: card('a'), count: 1 }]

    expect(removeCopy(entries, 'z')).toEqual(entries)
  })
})

describe('countCards', () => {
  it('suma las copias de todas las cartas', () => {
    expect(countCards([])).toBe(0)
    expect(
      countCards([
        { card: card('a'), count: 4 },
        { card: card('b'), count: 2 },
      ]),
    ).toBe(6)
  })
})

describe('sameEntries', () => {
  const entries: DeckEntry[] = [
    { card: card('a'), count: 2 },
    { card: card('b'), count: 1 },
  ]

  it('es cierto con las mismas cartas y copias, en cualquier orden', () => {
    expect(sameEntries(entries, [...entries].reverse())).toBe(true)
    expect(sameEntries([], [])).toBe(true)
  })

  it('es falso si cambian las copias o las cartas', () => {
    expect(sameEntries(entries, addCopy(entries, card('a')))).toBe(false)
    expect(sameEntries(entries, addCopy(entries, card('c')))).toBe(false)
    expect(sameEntries(entries, removeCopy(entries, 'b'))).toBe(false)
  })
})

describe('groupByCategory', () => {
  it('agrupa en Pokémon, Trainer y Energy, con el total de cada grupo', () => {
    const entries: DeckEntry[] = [
      { card: card('e', 'Energy'), count: 8 },
      { card: card('a'), count: 4 },
      { card: card('t', 'Trainer'), count: 2 },
      { card: card('b'), count: 1 },
    ]

    expect(groupByCategory(entries)).toEqual([
      { category: 'Pokemon', entries: [entries[1], entries[3]], total: 5 },
      { category: 'Trainer', entries: [entries[2]], total: 2 },
      { category: 'Energy', entries: [entries[0]], total: 8 },
    ])
  })

  it('devuelve los tres grupos vacíos para un deck sin cartas', () => {
    expect(groupByCategory([])).toEqual([
      { category: 'Pokemon', entries: [], total: 0 },
      { category: 'Trainer', entries: [], total: 0 },
      { category: 'Energy', entries: [], total: 0 },
    ])
  })
})
