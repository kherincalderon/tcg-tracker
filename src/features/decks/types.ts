export type CardCategory = 'Pokemon' | 'Trainer' | 'Energy'

export type Card = {
  id: string // id de TCGdex, p. ej. "sv06-130"
  name: string
  category: CardCategory
  setId: string // "sv06"
  setName: string // "Twilight Masquerade"
  number: string // "130"
  image: string | null // URL base de TCGdex, sin calidad ni extensión
  rarity: string | null // la spec 02 la usa para reconocer los ACE SPEC
  stage: string | null // solo Pokémon
  energyType: string | null // solo Energy: "Normal" es Basic Energy
}

export type DeckEntry = { card: Card; count: number }

export type Deck = {
  id: string // crypto.randomUUID()
  name: string
  entries: DeckEntry[]
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
}

export type Catalog = { cards: Card[]; downloadedAt: string }
