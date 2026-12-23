import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { DeckEntry } from '../types'
import { useDecksStore } from './decks'

const entries: DeckEntry[] = [
  {
    card: {
      id: 'sv06-130',
      name: 'Dragapult ex',
      category: 'Pokemon',
      setId: 'sv06',
      setName: 'Twilight Masquerade',
      number: '130',
      image: null,
      rarity: null,
      stage: 'Stage2',
      energyType: null,
    },
    count: 3,
  },
]

const store = () => useDecksStore.getState()

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-01-01T10:00:00.000Z'))
  useDecksStore.setState({ decks: [] })
  localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useDecksStore', () => {
  it('crea un deck con id, nombre sin espacios sobrantes y fechas', () => {
    const id = store().createDeck({ name: '  Dragapult  ', entries })

    expect(store().decks).toEqual([
      {
        id,
        name: 'Dragapult',
        entries,
        createdAt: '2026-01-01T10:00:00.000Z',
        updatedAt: '2026-01-01T10:00:00.000Z',
      },
    ])
  })

  it('actualiza solo el deck indicado y conserva su fecha de creación', () => {
    const first = store().createDeck({ name: 'Uno', entries: [] })
    store().createDeck({ name: 'Dos', entries: [] })

    vi.setSystemTime(new Date('2026-01-02T10:00:00.000Z'))
    store().updateDeck(first, { name: 'Uno bis', entries })

    expect(store().decks).toMatchObject([
      {
        name: 'Uno bis',
        entries,
        createdAt: '2026-01-01T10:00:00.000Z',
        updatedAt: '2026-01-02T10:00:00.000Z',
      },
      { name: 'Dos', entries: [], updatedAt: '2026-01-01T10:00:00.000Z' },
    ])
  })

  it('borra un deck', () => {
    const first = store().createDeck({ name: 'Uno', entries: [] })
    store().createDeck({ name: 'Dos', entries: [] })

    store().deleteDeck(first)

    expect(store().decks.map((deck) => deck.name)).toEqual(['Dos'])
  })

  it('guarda los decks en localStorage y los recupera', async () => {
    store().createDeck({ name: 'Uno', entries })
    const saved = localStorage.getItem('ptcg-tracker:decks')

    expect(JSON.parse(saved ?? '')).toMatchObject({
      version: 1,
      state: { decks: [{ name: 'Uno', entries }] },
    })

    useDecksStore.setState({ decks: [] })
    localStorage.setItem('ptcg-tracker:decks', saved ?? '')
    await useDecksStore.persist.rehydrate()

    expect(store().decks).toMatchObject([{ name: 'Uno', entries }])
  })
})
