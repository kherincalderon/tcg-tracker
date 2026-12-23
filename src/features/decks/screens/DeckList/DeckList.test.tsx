import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDecksStore } from '../../store/decks'
import { DeckList } from '.'

function renderList() {
  render(
    <MemoryRouter>
      <DeckList />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useDecksStore.setState({ decks: [] })
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('DeckList', () => {
  it('sin decks muestra el estado vacío con el enlace para crear uno', () => {
    renderList()

    expect(screen.getByText('Todavía no hay decks guardados.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Nuevo deck' })).toHaveAttribute('href', '/decks/nuevo')
  })

  it('lista los decks con un enlace para abrirlos', () => {
    const id = useDecksStore.getState().createDeck({ name: 'Dragapult', entries: [] })

    renderList()

    expect(screen.getByRole('link', { name: /Dragapult/ })).toHaveAttribute('href', `/decks/${id}`)
    expect(screen.getByText('0/60 cartas')).toBeInTheDocument()
  })

  it('borra el deck solo si se confirma', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    useDecksStore.getState().createDeck({ name: 'Dragapult', entries: [] })
    renderList()

    await user.click(screen.getByRole('button', { name: 'Borrar Dragapult' }))

    expect(screen.getByRole('link', { name: /Dragapult/ })).toBeInTheDocument()

    confirm.mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Borrar Dragapult' }))

    expect(screen.queryByRole('link', { name: /Dragapult/ })).not.toBeInTheDocument()
    expect(useDecksStore.getState().decks).toEqual([])
  })
})
