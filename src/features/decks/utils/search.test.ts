import { describe, expect, it } from 'vitest'

import type { Card } from '../types'
import { MAX_RESULTS, searchCards } from './search'

function card(name: string, id = name): Card {
  return {
    id,
    name,
    category: 'Trainer',
    setId: 'sv06',
    setName: 'Twilight Masquerade',
    number: '1',
    image: null,
    rarity: null,
    stage: null,
    energyType: null,
  }
}

const names = (cards: Card[], query: string) =>
  searchCards(cards, query).cards.map((found) => found.name)

describe('searchCards', () => {
  const cards = [card('Poké Ball'), card('Ultra Ball'), card("Boss's Orders")]

  it('ignora acentos y mayúsculas', () => {
    expect(names(cards, 'poke ball')).toEqual(['Poké Ball'])
    expect(names(cards, 'POKÉ')).toEqual(['Poké Ball'])
  })

  it('busca en cualquier parte del nombre', () => {
    expect(names(cards, ' ball ')).toEqual(['Poké Ball', 'Ultra Ball'])
  })

  it('pone primero los nombres que empiezan por lo escrito y ordena cada grupo por nombre', () => {
    const unsorted = [
      card('Superior Energy Retrieval'),
      card('Energy Switch'),
      card('Basic Grass Energy'),
      card('Energy Search'),
    ]

    expect(names(unsorted, 'energy')).toEqual([
      'Energy Search',
      'Energy Switch',
      'Basic Grass Energy',
      'Superior Energy Retrieval',
    ])
  })

  it('acepta el apóstrofo tipográfico', () => {
    expect(names(cards, 'boss’s')).toEqual(["Boss's Orders"])
  })

  it('no devuelve nada con menos de 2 caracteres', () => {
    expect(searchCards(cards, 'b')).toEqual({ cards: [], hasMore: false })
    expect(searchCards(cards, ' b ')).toEqual({ cards: [], hasMore: false })
  })

  it('devuelve como máximo 60 cartas y avisa si hay más', () => {
    const many = Array.from({ length: MAX_RESULTS + 1 }, (_, i) => card('Pikachu', `${i}`))

    expect(searchCards(many.slice(1), 'pika').hasMore).toBe(false)
    expect(searchCards(many, 'pika').cards).toHaveLength(60)
    expect(searchCards(many, 'pika').hasMore).toBe(true)
  })
})
