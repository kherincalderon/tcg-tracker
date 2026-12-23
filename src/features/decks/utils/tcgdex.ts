import type { Card, CardCategory } from '../types'

export const TCGDEX_URL = 'https://api.tcgdex.net/v2/graphql'

/** Marcas de regulación legales en Standard. Cambian con la rotación anual. */
export const REGULATION_MARKS = ['H', 'I', 'J']

/** Sets de Basic Energy: sus cartas no tienen marca de regulación. */
export const BASIC_ENERGY_SETS = ['sve', 'mee']

const CARD_FIELDS = 'id localId name category image rarity stage energyType set { id name }'

/**
 * Una sola petición, con un alias por marca y por set de Energy. Las Energy se filtran por el
 * prefijo del id porque las cartas pedidas con `set { cards }` llegan sin categoría.
 */
export const STANDARD_QUERY = `{
${[
  ...REGULATION_MARKS.map(
    (mark) => `  ${mark}: cards(filters: { regulationMark: "${mark}" }) { ${CARD_FIELDS} }`,
  ),
  ...BASIC_ENERGY_SETS.map(
    (setId) => `  ${setId}: cards(filters: { id: "${setId}-" }) { ${CARD_FIELDS} }`,
  ),
].join('\n')}
}`

const INVALID_RESPONSE = 'TCGdex ha devuelto una respuesta que no se puede leer.'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireText(value: unknown): string {
  if (typeof value !== 'string' || value === '') throw new Error(INVALID_RESPONSE)

  return value
}

function optionalText(value: unknown): string | null {
  if (value === null || value === undefined) return null

  return requireText(value)
}

function toCategory(value: unknown): CardCategory {
  if (value === 'Pokemon' || value === 'Trainer' || value === 'Energy') return value

  throw new Error(INVALID_RESPONSE)
}

export function toCard(raw: unknown): Card {
  if (!isRecord(raw) || !isRecord(raw.set)) throw new Error(INVALID_RESPONSE)

  return {
    id: requireText(raw.id),
    name: requireText(raw.name),
    category: toCategory(raw.category),
    setId: requireText(raw.set.id),
    setName: requireText(raw.set.name),
    number: requireText(raw.localId),
    image: optionalText(raw.image),
    rarity: optionalText(raw.rarity),
    stage: optionalText(raw.stage),
    energyType: optionalText(raw.energyType),
  }
}

/** Convierte la respuesta de `STANDARD_QUERY`. Lanza un error si no se puede usar entera. */
export function parseStandardResponse(response: unknown): Card[] {
  if (!isRecord(response) || response.errors !== undefined || !isRecord(response.data)) {
    throw new Error(INVALID_RESPONSE)
  }

  const { data } = response
  const list = (alias: string) => {
    const cards = data[alias]
    if (!Array.isArray(cards) || cards.length === 0) throw new Error(INVALID_RESPONSE)

    return cards.map(toCard)
  }

  const cards = [
    ...REGULATION_MARKS.flatMap(list),
    // El filtro por id busca el texto en cualquier posición, así que se comprueba el set.
    ...BASIC_ENERGY_SETS.flatMap((setId) => list(setId).filter((card) => card.setId === setId)),
  ]

  return [...new Map(cards.map((card) => [card.id, card])).values()]
}
