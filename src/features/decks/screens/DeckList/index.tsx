import { Link } from 'react-router'

import { EmptyScreen } from '@/shared/ui/EmptyScreen'

import { useDecksStore } from '../../store/decks'
import type { Deck } from '../../types'
import { countCards } from '../../utils/deck'

const NewDeckLink = () => {
  return (
    <Link to="/decks/nuevo" className="mt-4 inline-block rounded border border-current px-4 py-2">
      Nuevo deck
    </Link>
  )
}

export const DeckList = () => {
  const decks = useDecksStore((state) => state.decks)
  const deleteDeck = useDecksStore((state) => state.deleteDeck)

  if (decks.length === 0) {
    return (
      <EmptyScreen title="Decks" message="Todavía no hay decks guardados.">
        <NewDeckLink />
      </EmptyScreen>
    )
  }

  const confirmDelete = (deck: Deck) => {
    if (window.confirm(`¿Borrar el deck "${deck.name}"? No se puede deshacer.`)) {
      deleteDeck(deck.id)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold">Decks</h1>
      <NewDeckLink />
      <ul className="mt-4 divide-y divide-current/20">
        {decks.map((deck) => (
          <li key={deck.id} className="flex items-center gap-3">
            <Link to={`/decks/${deck.id}`} className="min-w-0 flex-1 py-3">
              <span className="block truncate font-medium">{deck.name}</span>
              <span className="block text-sm opacity-70">{countCards(deck.entries)}/60 cartas</span>
            </Link>
            <button
              type="button"
              aria-label={`Borrar ${deck.name}`}
              onClick={() => confirmDelete(deck)}
              className="py-3 text-sm underline"
            >
              Borrar
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
