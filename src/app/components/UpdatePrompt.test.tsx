import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UpdatePrompt } from './UpdatePrompt'

const sw = vi.hoisted(() => ({ needRefresh: false, update: vi.fn<() => Promise<void>>() }))

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: useState(sw.needRefresh),
    updateServiceWorker: sw.update,
  }),
}))

describe('UpdatePrompt', () => {
  beforeEach(() => {
    sw.needRefresh = false
    sw.update.mockReset()
  })

  it('no muestra nada si no hay versión nueva', () => {
    render(<UpdatePrompt />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('actualiza cuando el usuario lo pide', async () => {
    sw.needRefresh = true
    render(<UpdatePrompt />)

    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }))

    expect(sw.update).toHaveBeenCalledOnce()
  })

  it('se puede posponer', async () => {
    sw.needRefresh = true
    render(<UpdatePrompt />)

    await userEvent.click(screen.getByRole('button', { name: 'Más tarde' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(sw.update).not.toHaveBeenCalled()
  })
})
