import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { Deck, DeckEntry } from '../types'

export type DeckDraft = { name: string; entries: DeckEntry[] }

type DecksState = {
  decks: Deck[]
  /** Devuelve el id del deck creado. */
  createDeck: (draft: DeckDraft) => string
  updateDeck: (id: string, draft: DeckDraft) => void
  deleteDeck: (id: string) => void
}

export const useDecksStore = create<DecksState>()(
  persist(
    (set) => ({
      decks: [],
      createDeck: ({ name, entries }) => {
        const id = crypto.randomUUID()
        const now = new Date().toISOString()
        const deck: Deck = { id, name: name.trim(), entries, createdAt: now, updatedAt: now }

        set(({ decks }) => ({ decks: [...decks, deck] }))

        return id
      },
      updateDeck: (id, { name, entries }) => {
        const updatedAt = new Date().toISOString()

        set(({ decks }) => ({
          decks: decks.map((deck) =>
            deck.id === id ? { ...deck, name: name.trim(), entries, updatedAt } : deck,
          ),
        }))
      },
      deleteDeck: (id) => {
        set(({ decks }) => ({ decks: decks.filter((deck) => deck.id !== id) }))
      },
    }),
    {
      name: 'ptcg-tracker:decks',
      version: 1,
      partialize: ({ decks }) => ({ decks }),
    },
  ),
)
