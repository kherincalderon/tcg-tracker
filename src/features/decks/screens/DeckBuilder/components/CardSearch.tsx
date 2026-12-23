import { useEffect, useState } from 'react'

import { formatDate } from '@/shared/utils/date'

import { useCatalogStore } from '../../../store/catalog'
import type { Card } from '../../../types'
import { MIN_QUERY_LENGTH, searchCards } from '../../../utils/search'
import { CardImage } from './CardImage'

const buttonClass = 'rounded border border-current px-3 py-1 text-sm disabled:opacity-40'

export const CardSearch = ({ onAdd }: { onAdd: (card: Card) => void }) => {
  const { catalog, isLoading, hasError, load, update } = useCatalogStore()
  const [query, setQuery] = useState('')

  // El catálogo solo se pide al abrir el deck builder.
  useEffect(() => {
    void load()
  }, [load])

  if (!catalog) {
    return (
      <section aria-label="Buscar" className="mt-6">
        {hasError ? (
          <div role="alert">
            <p>No se ha podido descargar el catálogo. Revisa tu conexión.</p>
            <button type="button" onClick={() => void load()} className={`mt-2 ${buttonClass}`}>
              Reintentar
            </button>
          </div>
        ) : (
          <output className="block">Cargando el catálogo…</output>
        )}
      </section>
    )
  }

  const results = searchCards(catalog.cards, query)
  const isSearching = query.trim().length >= MIN_QUERY_LENGTH

  return (
    <section aria-label="Buscar" className="mt-6">
      <label className="block">
        <span className="block text-sm opacity-70">Buscar cartas por nombre</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mt-1 w-full rounded border border-current/40 bg-transparent px-3 py-2"
        />
      </label>

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-sm opacity-70">Catálogo del {formatDate(catalog.downloadedAt)}</p>
        <button
          type="button"
          disabled={isLoading}
          onClick={() => void update()}
          className={buttonClass}
        >
          {isLoading ? 'Actualizando…' : 'Actualizar catálogo'}
        </button>
      </div>
      {hasError && (
        <p role="alert" className="mt-2 text-sm">
          No se ha podido actualizar el catálogo. Se mantiene el anterior.
        </p>
      )}

      {isSearching && results.cards.length === 0 && (
        <p className="mt-4">No hay cartas con ese nombre.</p>
      )}
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {results.cards.map((card) => (
          <li key={card.id}>
            <button
              type="button"
              aria-label={`Añadir ${card.name}, ${card.setName} ${card.number}`}
              onClick={() => onAdd(card)}
              className="block w-full text-left"
            >
              <CardImage card={card} />
              <span className="mt-1 block text-xs opacity-70">
                {card.setName} · {card.number}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {results.hasMore && (
        <p className="mt-4 text-sm">Escribe más letras para afinar la búsqueda</p>
      )}
    </section>
  )
}
