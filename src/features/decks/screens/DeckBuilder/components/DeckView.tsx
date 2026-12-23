import type { Card, CardCategory, DeckEntry } from '../../../types'
import { countCards, groupByCategory } from '../../../utils/deck'
import { CardImage } from './CardImage'

const GROUP_NAMES: Record<CardCategory, string> = {
  Pokemon: 'Pokémon',
  Trainer: 'Trainer',
  Energy: 'Energy',
}

type DeckViewProps = {
  entries: DeckEntry[]
  onAdd: (card: Card) => void
  onRemove: (cardId: string) => void
}

const buttonClass = 'size-8 rounded border border-current/40 text-lg leading-none'

export const DeckView = ({ entries, onAdd, onRemove }: DeckViewProps) => (
  <section aria-label="Deck" className="mt-6">
    <h2 className="text-lg font-semibold">{countCards(entries)}/60 cartas</h2>
    {groupByCategory(entries).map((group) => (
      <section key={group.category} className="mt-4">
        <h3 className="font-medium">
          {GROUP_NAMES[group.category]} ({group.total})
        </h3>
        <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {group.entries.map(({ card, count }) => {
            const label = `${card.name}, ${card.setName} ${card.number}`

            return (
              <li key={card.id}>
                <CardImage card={card} inDeck />
                <div className="mt-1 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label={`Quitar una copia de ${label}`}
                    onClick={() => onRemove(card.id)}
                    className={buttonClass}
                  >
                    −
                  </button>
                  <span className="font-semibold tabular-nums">{count}</span>
                  <button
                    type="button"
                    aria-label={`Añadir una copia de ${label}`}
                    onClick={() => onAdd(card)}
                    className={buttonClass}
                  >
                    +
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    ))}
  </section>
)
