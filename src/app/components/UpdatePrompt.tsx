import { useRegisterSW } from 'virtual:pwa-register/react'

export const UpdatePrompt = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-4 mx-auto max-w-md rounded-lg border border-current/30 bg-[Canvas] p-4 shadow-lg"
    >
      <p>Hay una versión nueva disponible.</p>
      <div className="mt-3 flex justify-end gap-4">
        <button type="button" onClick={() => setNeedRefresh(false)}>
          Más tarde
        </button>
        <button type="button" className="font-bold" onClick={() => void updateServiceWorker(true)}>
          Actualizar
        </button>
      </div>
    </div>
  )
}
