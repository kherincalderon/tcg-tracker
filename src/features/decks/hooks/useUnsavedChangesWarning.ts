import { useEffect } from 'react'
import { useBlocker } from 'react-router'

/** Pide confirmación antes de salir de la pantalla o de cerrar la página con cambios sin guardar. */
export function useUnsavedChangesWarning(hasChanges: boolean) {
  const blocker = useBlocker(hasChanges)

  useEffect(() => {
    if (blocker.state !== 'blocked') return

    if (window.confirm('Hay cambios sin guardar. ¿Salir de todos modos?')) {
      blocker.proceed()
    } else {
      blocker.reset()
    }
  }, [blocker])

  useEffect(() => {
    if (!hasChanges) return

    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)

    return () => window.removeEventListener('beforeunload', warn)
  }, [hasChanges])
}
