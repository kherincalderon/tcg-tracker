# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

## Idioma

- Responde siempre en español.
- Escribe siempre en español toda la documentación (README, archivos Markdown, guías y comentarios de documentación).

## Proyecto

PTCG Tracker: diario de partidas y calculadora de probabilidades para jugadores de Pokémon TCG. Funciona sin conexión y guarda todo en el dispositivo, sin cuentas ni servidor. Es un proyecto de fans no oficial. `README.md` es la especificación del producto y de la arquitectura.

**Estado actual:** `src/` sigue siendo la plantilla de Vite + React + TS sin modificar. El MVP, la estructura y gran parte del stack descrito abajo están planificados, no construidos.

## Comandos

Usa pnpm.

```bash
pnpm install
pnpm dev
pnpm build      # tsc -b (comprobación de tipos) y después vite build
pnpm lint       # oxlint
pnpm preview    # sirve el build de producción; úsalo para probar el comportamiento offline/PWA
```

Todavía no hay ejecutor de tests ni script `test`. El previsto es Vitest.

## Stack

- Instalado: Vite, React 19, TypeScript, React Compiler (mediante Babel en `vite.config.ts`), Oxlint.
- Previsto, aún sin instalar: Tailwind CSS, React Router, Zustand con `persist` (localStorage), vite-plugin-pwa, Vitest y Cloudflare Pages para el alojamiento.

TypeScript tiene activados `verbatimModuleSyntax` (usa `import type` para las importaciones que son solo de tipos) y `erasableSyntaxOnly` (sin enums, namespaces ni propiedades declaradas en los parámetros del constructor).

## Alcance del MVP

- **Mazos:** nombre y lista de cartas en texto plano.
- **Partidas:** mazo propio, mazo rival, quién empezó, resultado y una nota; el torneo y la ronda son opcionales. El historial se puede editar, borrar y filtrar por mazo.
- **Estadísticas:** porcentaje de victorias global y por enfrentamiento, siempre acompañado del número de partidas.
- **Calculadora:** probabilidad de mulligan, de empezar con una carta concreta y de tener al menos una copia en los premios.
- **Copia de seguridad:** exportar e importar todos los datos en JSON.

El README los menciona como ideas para más adelante, así que quedan fuera del MVP: importar y validar listas de Pokémon TCG Live, versiones de mazos, detalle de cada juego en Bo3, manos de prueba, sincronización entre dispositivos y datos del metajuego.

## Arquitectura

Estructura organizada por funcionalidades:

- `src/app/`: solo composición (`App.tsx`, `router/` con el layout de pestañas, `providers/`).
- `src/features/<dominio>/`: `decks`, `matches` (registro e historial), `stats` (lee de partidas y mazos), `calculator`, `backup`.
- `src/shared/`: código reutilizable sin reglas de negocio (`ui/`, `hooks/`, `lib/` para el almacenamiento, `utils/` para fechas y porcentajes).

Dentro de cada funcionalidad, crea solo las carpetas que necesite: `components/` (UI usada por varias pantallas), `hooks/`, `screens/<Nombre>/index.tsx` (con su propio `components/`), `store/` (Zustand + persist), `utils/` (con tests), `types.ts` e `index.ts` como API pública.

Reglas de dependencias (Oxlint no está configurado para hacerlas cumplir):

- `app` puede importar de `features` y de `shared`.
- Una funcionalidad importa otra solo a través de su `index.ts`, sin ciclos.
- `shared` nunca importa de `features` ni de `app`.
- `utils/` contiene solo funciones puras: sin React y sin acceso al almacenamiento.
