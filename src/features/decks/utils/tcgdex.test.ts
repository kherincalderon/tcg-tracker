import { describe, expect, it } from 'vitest'

import { parseStandardResponse, STANDARD_QUERY, toCard } from './tcgdex'

const raw = {
  id: 'sv06-130',
  localId: '130',
  name: 'Dragapult ex',
  category: 'Pokemon',
  image: 'https://assets.tcgdex.net/en/sv/sv06/130',
  rarity: 'Double rare',
  stage: 'Stage2',
  energyType: null,
  set: { id: 'sv06', name: 'Twilight Masquerade' },
}

const energy = (setId: string) => ({
  id: `${setId}-001`,
  localId: '001',
  name: 'Grass Energy',
  category: 'Energy',
  image: null,
  rarity: 'Common',
  stage: null,
  energyType: 'Normal',
  set: { id: setId, name: 'Energy' },
})

const data = {
  H: [raw],
  I: [{ ...raw, id: 'me01-001' }],
  J: [{ ...raw, id: 'me04-001' }],
  sve: [energy('sve')],
  mee: [energy('mee')],
}

describe('STANDARD_QUERY', () => {
  it('pide las tres marcas y los dos sets de Basic Energy', () => {
    for (const filter of ['"H"', '"I"', '"J"', '"sve-"', '"mee-"']) {
      expect(STANDARD_QUERY).toContain(filter)
    }
  })
})

describe('toCard', () => {
  it('convierte una carta de TCGdex', () => {
    expect(toCard(raw)).toEqual({
      id: 'sv06-130',
      name: 'Dragapult ex',
      category: 'Pokemon',
      setId: 'sv06',
      setName: 'Twilight Masquerade',
      number: '130',
      image: 'https://assets.tcgdex.net/en/sv/sv06/130',
      rarity: 'Double rare',
      stage: 'Stage2',
      energyType: null,
    })
  })

  it('usa null en los campos opcionales que faltan', () => {
    const required = {
      ...raw,
      image: undefined,
      rarity: undefined,
      stage: undefined,
      energyType: undefined,
    }

    expect(toCard(required)).toMatchObject({
      image: null,
      rarity: null,
      stage: null,
      energyType: null,
    })
  })

  it.each([
    ['sin nombre', { ...raw, name: null }],
    ['sin set', { ...raw, set: null }],
    ['con una categoría desconocida', { ...raw, category: 'Stadium' }],
  ])('rechaza una carta %s', (_, card) => {
    expect(() => toCard(card)).toThrow('respuesta que no se puede leer')
  })
})

describe('parseStandardResponse', () => {
  it('une todas las listas', () => {
    expect(parseStandardResponse({ data }).map((card) => card.id)).toEqual([
      'sv06-130',
      'me01-001',
      'me04-001',
      'sve-001',
      'mee-001',
    ])
  })

  it('quita las cartas repetidas y las Energy de otros sets', () => {
    const cards = parseStandardResponse({
      data: { ...data, I: [raw], sve: [energy('sve'), energy('xsve')] },
    })

    expect(cards.map((card) => card.id)).toEqual(['sv06-130', 'me04-001', 'sve-001', 'mee-001'])
  })

  it.each([
    ['no es un objeto', 'error'],
    ['trae errores', { data, errors: [{ message: 'fallo' }] }],
    ['no trae datos', { data: null }],
    ['le falta una lista', { data: { ...data, J: undefined } }],
    ['tiene una lista vacía', { data: { ...data, H: [] } }],
    ['tiene una carta inválida', { data: { ...data, H: [{}] } }],
  ])('rechaza la respuesta si %s', (_, response) => {
    expect(() => parseStandardResponse(response)).toThrow('respuesta que no se puede leer')
  })
})
