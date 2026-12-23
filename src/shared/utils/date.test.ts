import { describe, expect, it } from 'vitest'

import { formatDate } from './date'

describe('formatDate', () => {
  it('muestra la fecha en español', () => {
    expect(formatDate('2026-01-31T12:00:00.000Z')).toBe('31 ene 2026')
  })
})
