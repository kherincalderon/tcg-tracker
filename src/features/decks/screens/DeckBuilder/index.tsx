import { type SubmitEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { EmptyScreen } from '@/shared/ui/EmptyScreen'

import { useUnsavedChangesWarning } from '../../hooks/useUnsavedChangesWarning'
import { useDecksStore } from '../../store/decks'
import type { Card, Deck } from '../../types'
import { addCopy, removeCopy, sameEntries } from '../../utils/deck'
import { CardSearch } from './components/CardSearch'
import { DeckView } from './components/DeckView'

const VIEWS = [
  { id: 'deck', label: 'Deck' },
  { id: 'search', label: 'Buscar' },
] as const

type View = (typeof VIEWS)[number]['id']

/** Por debajo de 1024 px solo se ve la vista elegida; desde ahí, las dos en columnas. */
const paneClass = (isActive: boolean) => (isActive ? undefined : 'hidden lg:block')

const DeckForm = ({ deck }: { deck: Deck | undefined }) => {
  const navigate = useNavigate()
  const createDeck = useDecksStore((state) => state.createDeck)
  const updateDeck = useDecksStore((state) => state.updateDeck)

  const [name, setName] = useState(deck?.name ?? '')
  const [entries, setEntries] = useState(deck?.entries ?? [])
  const [createdId, setCreatedId] = useState<string | null>(null)
  const [view, setView] = useState<View>('deck')

  const trimmedName = name.trim()
  const hasChanges = deck
    ? trimmedName !== deck.name || !sameEntries(entries, deck.entries)
    : createdId === null && (trimmedName !== '' || entries.length > 0)

  useUnsavedChangesWarning(hasChanges)

  // Se navega después de renderizar, cuando el aviso ya sabe que no quedan cambios.
  useEffect(() => {
    if (createdId) void navigate(`/decks/${createdId}`, { replace: true })
  }, [createdId, navigate])

  const add = (card: Card) => setEntries((current) => addCopy(current, card))
  const remove = (cardId: string) => setEntries((current) => removeCopy(current, cardId))

  const save = (event: SubmitEvent) => {
    event.preventDefault()
    if (!trimmedName) return

    setName(trimmedName)

    if (deck) {
      updateDeck(deck.id, { name: trimmedName, entries })
    } else {
      setCreatedId(createDeck({ name: trimmedName, entries }))
    }
  }

  return (
    <section>
      <Link to="/decks" className="text-sm underline">
        Volver a decks
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{deck ? 'Editar deck' : 'Nuevo deck'}</h1>
      <form onSubmit={save} className="mt-4 flex items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="block text-sm opacity-70">Nombre del deck</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded border border-current/40 bg-transparent px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={!trimmedName}
          className="rounded border border-current px-4 py-2 disabled:opacity-40"
        >
          Guardar
        </button>
      </form>
      <fieldset aria-label="Vista" className="mt-4 flex gap-2 lg:hidden">
        {VIEWS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="flex-1 rounded border border-current/40 py-2 aria-pressed:border-current aria-pressed:font-bold aria-pressed:underline"
          >
            {label}
          </button>
        ))}
      </fieldset>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className={paneClass(view === 'deck')}>
          <DeckView entries={entries} onAdd={add} onRemove={remove} />
        </div>
        <div className={paneClass(view === 'search')}>
          <CardSearch onAdd={add} />
        </div>
      </div>
    </section>
  )
}

export const DeckBuilder = () => {
  const { deckId } = useParams()
  const deck = useDecksStore((state) => state.decks.find((item) => item.id === deckId))

  if (deckId && !deck) {
    return (
      <EmptyScreen title="Deck no encontrado" message="No existe ningún deck en esta dirección.">
        <Link to="/decks" className="mt-4 inline-block underline">
          Volver a decks
        </Link>
      </EmptyScreen>
    )
  }

  // La `key` reinicia el formulario al pasar de un deck a otro.
  return <DeckForm key={deckId ?? 'nuevo'} deck={deck} />
}
