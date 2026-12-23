import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { routes } from './routes'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })

describe('rutas', () => {
  it('redirige la raíz a partidas', async () => {
    renderAt('/')

    expect(await heading('Partidas')).toBeInTheDocument()
  })

  it('navega por las cinco pestañas y marca la activa', async () => {
    const user = userEvent.setup()
    renderAt('/partidas')

    for (const name of ['Decks', 'Estadísticas', 'Calculadora', 'Respaldo', 'Partidas']) {
      await user.click(screen.getByRole('link', { name }))

      expect(await heading(name)).toBeInTheDocument()
      expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    }
  })

  it('muestra la pantalla de ruta no encontrada', async () => {
    renderAt('/no-existe')

    expect(await heading('No encontrada')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a partidas' })).toHaveAttribute('href', '/partidas')
  })
})
