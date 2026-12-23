import { useState } from 'react'

import type { Card } from '../../../types'

type CardImageProps = {
  card: Card
  /** Las miniaturas del deck llevan `?deck`: solo esas se guardan para verlas sin conexión. */
  inDeck?: boolean
}

export const CardImage = ({ card, inDeck = false }: CardImageProps) => {
  const [hasFailed, setHasFailed] = useState(false)

  if (!card.image || hasFailed) {
    return (
      <span className="flex aspect-[63/88] flex-col items-center justify-center gap-1 overflow-hidden rounded-md border border-current/30 p-1 text-center text-xs">
        <span className="font-medium">{card.name}</span>
        <span className="opacity-70">{card.setName}</span>
        <span className="opacity-70">{card.number}</span>
      </span>
    )
  }

  return (
    <img
      src={`${card.image}/low.webp${inDeck ? '?deck' : ''}`}
      alt={`${card.name}, ${card.setName} ${card.number}`}
      loading="lazy"
      // Con CORS la caché guarda la respuesta real; una opaca no se guardaría con `CacheFirst`.
      crossOrigin="anonymous"
      onError={() => setHasFailed(true)}
      className="aspect-[63/88] w-full rounded-md"
    />
  )
}
