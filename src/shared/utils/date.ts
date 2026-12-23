const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' })

/** "2026-01-31T10:00:00Z" → "31 ene 2026", en la zona horaria del dispositivo. */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}
