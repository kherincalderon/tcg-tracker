import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDecksStore } from '../../store/decks'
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

beforeEach(() => {
  useDecksStore.setState({ decks: [] })
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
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
