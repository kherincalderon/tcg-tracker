import { NavLink, Outlet, useMatches } from 'react-router'

const tabs = [
  { to: '/partidas', label: 'Partidas' },
  { to: '/decks', label: 'Decks' },
  { to: '/estadisticas', label: 'Estadísticas' },
  { to: '/calculadora', label: 'Calculadora' },
  { to: '/respaldo', label: 'Respaldo' },
]

export const TabsLayout = () => {
  // Las rutas con `handle.isWide` usan más ancho en pantallas grandes.
  const isWide = useMatches().some(
    (match) => (match.handle as { isWide?: boolean } | undefined)?.isWide,
  )

  return (
    <div className={`mx-auto flex min-h-dvh max-w-xl flex-col ${isWide ? 'lg:max-w-6xl' : ''}`}>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
      <nav
        aria-label="Secciones"
        className="sticky bottom-0 border-t border-current/20 bg-[Canvas] pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex">
          {tabs.map(({ to, label }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `block py-3 text-center text-xs ${isActive ? 'font-bold underline' : 'opacity-70'}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
