import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useCatalogStore } from '../../store/catalog'
import { useDecksStore } from '../../store/decks'
import type { Card } from '../../types'
import { DeckBuilder } from '.'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/decks', element: <p>Lista de decks</p> },
      { path: '/decks/nuevo', Component: DeckBuilder },
      { path: '/decks/:deckId', Component: DeckBuilder },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)

  return router
}

const decks = () => useDecksStore.getState().decks
const createDeck = (name: string) => useDecksStore.getState().createDeck({ name, entries: [] })
const nameInput = () => screen.getByRole('textbox', { name: 'Nombre del deck' })
const saveButton = () => screen.getByRole('button', { name: 'Guardar' })
const backLink = () => screen.getByRole('link', { name: 'Volver a decks' })

function unloadIsBlocked() {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)

  return event.defaultPrevented
}

function card(id: string, name: string, extra: Partial<Card> = {}): Card {
  return {
    id,
    name,
    category: 'Pokemon',
    setId: 'sv06',
    setName: 'Twilight Masquerade',
    number: id,
    image: `https://assets.tcgdex.net/en/sv/sv06/${id}`,
    rarity: null,
    stage: null,
    energyType: null,
    ...extra,
  }
}

const dragapult = card('130', 'Dragapult ex')
const pokeBall = card('2', 'Poké Ball', { category: 'Trainer' })
const energy = card('3', 'Grass Energy', { category: 'Energy', image: null })
const catalog = {
  cards: [dragapult, pokeBall, energy],
  downloadedAt: '2026-01-31T12:00:00.000Z',
}

const search = () => screen.getByRole('searchbox', { name: 'Buscar cartas por nombre' })
const deckView = () => screen.getByRole('region', { name: 'Deck' })
const button = (name: string) => screen.getByRole('button', { name })

beforeEach(() => {
  useCatalogStore.setState({ catalog, isLoading: false, hasError: false })
  useDecksStore.setState({ decks: [] })
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('DeckBuilder', () => {
  it('no permite guardar sin nombre', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    expect(saveButton()).toBeDisabled()

    await user.type(nameInput(), '   {Enter}')

    expect(saveButton()).toBeDisabled()
    expect(decks()).toEqual([])
  })

  it('guarda un deck nuevo y pasa a su dirección sin pedir confirmación', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm')
    const router = renderAt('/decks/nuevo')

    await user.type(nameInput(), ' Dragapult ')
    await user.click(saveButton())

    expect(await screen.findByRole('heading', { name: 'Editar deck' })).toBeInTheDocument()
    expect(decks()).toMatchObject([{ name: 'Dragapult' }])
    expect(router.state.location.pathname).toBe(`/decks/${decks()[0]?.id}`)
    expect(nameInput()).toHaveValue('Dragapult')
    expect(confirm).not.toHaveBeenCalled()
  })

  it('actualiza un deck existente sin crear otro', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm')
    renderAt(`/decks/${createDeck('Dragapult')}`)

    await user.clear(nameInput())
    await user.type(nameInput(), 'Gardevoir')
    await user.click(saveButton())
    await user.click(backLink())

    expect(decks()).toMatchObject([{ name: 'Gardevoir' }])
    expect(screen.getByText('Lista de decks')).toBeInTheDocument()
    expect(confirm).not.toHaveBeenCalled()
  })

  it('sale sin preguntar si no hay cambios', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm')
    renderAt('/decks/nuevo')

    expect(unloadIsBlocked()).toBe(false)

    await user.click(backLink())

    expect(screen.getByText('Lista de decks')).toBeInTheDocument()
    expect(confirm).not.toHaveBeenCalled()
  })

  it('con cambios sin guardar pide confirmación antes de salir', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderAt('/decks/nuevo')

    await user.type(nameInput(), 'Dragapult')

    expect(unloadIsBlocked()).toBe(true)

    await user.click(backLink())

    expect(confirm).toHaveBeenCalledOnce()
    expect(nameInput()).toHaveValue('Dragapult')

    confirm.mockReturnValue(true)
    await user.click(backLink())

    expect(await screen.findByText('Lista de decks')).toBeInTheDocument()
    expect(decks()).toEqual([])
  })

  it('no arrastra el nombre de un deck a otro', async () => {
    const first = createDeck('Uno')
    const second = createDeck('Dos')
    const router = renderAt(`/decks/${first}`)

    await act(() => router.navigate(`/decks/${second}`))

    expect(nameInput()).toHaveValue('Dos')
  })

  it('muestra un mensaje y un enlace si el deck no existe', () => {
    renderAt('/decks/no-existe')

    expect(screen.getByRole('heading', { name: 'Deck no encontrado' })).toBeInTheDocument()
    expect(backLink()).toHaveAttribute('href', '/decks')
  })
})

describe('DeckBuilder: cartas', () => {
  it('busca por nombre y muestra el set y el número', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    await user.type(search(), 'p')

    expect(screen.queryByRole('button', { name: /^Añadir / })).not.toBeInTheDocument()

    await user.type(search(), 'oke ball')

    expect(button('Añadir Poké Ball, Twilight Masquerade 2')).toHaveTextContent(
      'Twilight Masquerade · 2',
    )

    await user.type(search(), 'zz')

    expect(screen.getByText('No hay cartas con ese nombre.')).toBeInTheDocument()
  })

  it('pide afinar la búsqueda cuando hay más de 60 coincidencias', async () => {
    const user = userEvent.setup()
    const many = Array.from({ length: 61 }, (_, i) => card(`${i}`, 'Pikachu'))
    useCatalogStore.setState({ catalog: { ...catalog, cards: many } })
    renderAt('/decks/nuevo')

    await user.type(search(), 'pika')

    expect(screen.getAllByRole('button', { name: /^Añadir Pikachu/ })).toHaveLength(60)
    expect(screen.getByText('Escribe más letras para afinar la búsqueda')).toBeInTheDocument()
  })

  it('añade y quita copias, con el contador y el total de cada grupo', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    await user.type(search(), 'dragapult')
    await user.click(button('Añadir Dragapult ex, Twilight Masquerade 130'))
    await user.click(button('Añadir una copia de Dragapult ex, Twilight Masquerade 130'))
    await user.clear(search())
    await user.type(search(), 'ball')
    await user.click(button('Añadir Poké Ball, Twilight Masquerade 2'))

    const deck = within(deckView())
    expect(deck.getByRole('heading', { name: '3/60 cartas' })).toBeInTheDocument()
    expect(deck.getByRole('heading', { name: 'Pokémon (2)' })).toBeInTheDocument()
    expect(deck.getByRole('heading', { name: 'Trainer (1)' })).toBeInTheDocument()
    expect(deck.getByRole('heading', { name: 'Energy (0)' })).toBeInTheDocument()

    await user.click(button('Quitar una copia de Poké Ball, Twilight Masquerade 2'))

    expect(deck.getByRole('heading', { name: '2/60 cartas' })).toBeInTheDocument()
    expect(deck.queryByRole('img', { name: /Poké Ball/ })).not.toBeInTheDocument()
  })

  it('guarda las cartas y vuelve a mostrarlas sin necesitar el catálogo', async () => {
    const user = userEvent.setup()
    const id = createDeck('Dragapult')
    useDecksStore
      .getState()
      .updateDeck(id, { name: 'Dragapult', entries: [{ card: dragapult, count: 4 }] })
    useCatalogStore.setState({ catalog: null, hasError: true })
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('sin red')))
    renderAt(`/decks/${id}`)

    expect(within(deckView()).getByRole('img', { name: /Dragapult ex/ })).toBeInTheDocument()

    await user.click(button('Añadir una copia de Dragapult ex, Twilight Masquerade 130'))
    await user.click(saveButton())

    expect(decks()[0]?.entries).toEqual([{ card: dragapult, count: 5 }])
  })

  it('no considera cambios añadir una carta y volver a quitarla', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm')
    renderAt(`/decks/${createDeck('Dragapult')}`)

    await user.type(search(), 'dragapult')
    await user.click(button('Añadir Dragapult ex, Twilight Masquerade 130'))

    expect(unloadIsBlocked()).toBe(true)

    await user.click(button('Quitar una copia de Dragapult ex, Twilight Masquerade 130'))
    await user.click(backLink())

    expect(confirm).not.toHaveBeenCalled()
  })

  it('pide la miniatura con ?deck solo en la vista del deck', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    await user.type(search(), 'dragapult')

    const image = () => screen.getByRole('img', { name: /Dragapult ex/ })
    expect(image()).toHaveAttribute('src', `${dragapult.image}/low.webp`)

    await user.click(button('Añadir Dragapult ex, Twilight Masquerade 130'))

    expect(within(deckView()).getByRole('img')).toHaveAttribute(
      'src',
      `${dragapult.image}/low.webp?deck`,
    )
  })

  it('muestra un recuadro si la carta no tiene imagen o no se puede cargar', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    await user.type(search(), 'grass')

    const result = button('Añadir Grass Energy, Twilight Masquerade 3')
    expect(within(result).queryByRole('img')).not.toBeInTheDocument()
    expect(result).toHaveTextContent('Grass Energy')

    await user.clear(search())
    await user.type(search(), 'dragapult')
    fireEvent.error(screen.getByRole('img', { name: /Dragapult ex/ }))

    expect(button('Añadir Dragapult ex, Twilight Masquerade 130')).toHaveTextContent('Dragapult ex')
  })

  it('muestra la carga, el error y permite reintentar la descarga', async () => {
    const user = userEvent.setup()
    let fail: (error: Error) => void = () => {}
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(
      () =>
        new Promise((_, reject) => {
          fail = reject
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    useCatalogStore.setState({ catalog: null })
    renderAt('/decks/nuevo')

    expect(screen.getByRole('status')).toHaveTextContent('Cargando el catálogo…')
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce())

    await act(async () => fail(new TypeError('sin red')))
    await user.click(button('Reintentar'))

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })

  it('muestra la fecha del catálogo y lo conserva si falla la actualización', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('sin red')))
    renderAt('/decks/nuevo')

    expect(screen.getByText('Catálogo del 31 ene 2026')).toBeInTheDocument()

    await user.click(button('Actualizar catálogo'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Se mantiene el anterior')
    expect(useCatalogStore.getState().catalog).toEqual(catalog)
  })
})

describe('DeckBuilder: vistas', () => {
  it('alterna entre Deck y Buscar sin perder lo escrito', async () => {
    const user = userEvent.setup()
    renderAt('/decks/nuevo')

    expect(button('Deck')).toHaveAttribute('aria-pressed', 'true')
    expect(button('Buscar')).toHaveAttribute('aria-pressed', 'false')

    await user.click(button('Buscar'))
    await user.type(search(), 'ball')
    await user.click(button('Deck'))
    await user.click(button('Buscar'))

    expect(button('Buscar')).toHaveAttribute('aria-pressed', 'true')
    expect(search()).toHaveValue('ball')
  })
})
