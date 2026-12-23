# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

## Idioma

- Responde siempre en español.
- Escribe siempre en español toda la documentación (README, archivos Markdown, guías y comentarios de documentación).
- Los términos del juego que se usan igual en todo el mundo van en inglés, también en la interfaz y en las rutas: deck, deck builder, matchup, win rate, mulligan, prize cards, meta, test hand, Standard, Trainer, Energy, Supporter, Item, etc. El resto del texto va en español.

## Proyecto

PTCG Tracker: diario de partidas y calculadora de probabilidades para jugadores de Pokémon TCG. Funciona sin conexión y guarda todo en el dispositivo, sin cuentas ni servidor propio. La única dependencia de red es la API pública TCGdex, para las cartas y sus imágenes. Es un proyecto de fans no oficial. `README.md` es la especificación del producto y de la arquitectura.

**Estado actual:** la base está montada (herramientas, navegación y PWA) y los decks funcionan según la spec 01. Las demás pestañas siguen vacías: cada funcionalidad del MVP se construye a partir de una spec.

## Flujo de trabajo con specs

Las specs viven en `specs/` y se gestionan con las skills `/spec` y `/spec-impl`.

1. `/spec <descripción>` crea `specs/NN-slug.md`, en español y en estado `Borrador`.
2. El usuario la revisa, la cambia a `Aprobado` y hace commit. Claude nunca aprueba una spec.
3. `/spec-impl NN-slug` crea la rama `spec-NN-slug` e implementa paso a paso; `pnpm check` debe pasar en cada paso.
4. Verificados los criterios de aceptación, pasa a `Implementado` y se fusiona.

- Estados: `Borrador`, `En revisión`, `Aprobado`, `Implementado`, `Obsoleto`. Los encabezados de sección también van en español.
- Toda funcionalidad parte de una spec aprobada; las correcciones pequeñas no la necesitan.
- `specs/.spec-config.yml` controla si `/spec-impl` crea la rama y hace commits.

## Comandos

Usa pnpm (Node `^24.15.0 || >=26.0.0`).

```bash
pnpm install
pnpm dev
pnpm check        # format:check, lint, test y build; debe pasar antes de dar algo por terminado
pnpm test         # Vitest, una pasada
pnpm test:watch
pnpm exec vitest run src/app/router   # un archivo o carpeta concretos
pnpm lint         # Oxlint (lint:fix para corregir)
pnpm format       # Oxfmt (format:check para comprobar)
pnpm build        # tsc -b (comprobación de tipos) y después vite build
pnpm preview      # sirve el build de producción; úsalo para probar el comportamiento offline/PWA
```

## Stack

- Vite, React 19, TypeScript y React Compiler (mediante Babel en `vite.config.ts`).
- Tailwind CSS 4, React Router 8 y vite-plugin-pwa (el usuario decide cuándo actualizar).
- Zustand: con `persist` (localStorage) para los decks; el catálogo de cartas va en IndexedDB (`src/shared/lib/idb.ts`).
- TCGdex (GraphQL) como origen de las cartas. Las marcas de regulación de Standard son constantes en `src/features/decks/utils/tcgdex.ts`.
- Vitest con jsdom y Testing Library; Oxlint con reglas de tipos y Oxfmt.
- Previsto: Cloudflare Pages para el alojamiento.

TypeScript tiene activados `verbatimModuleSyntax` (usa `import type` para las importaciones que son solo de tipos), `erasableSyntaxOnly` (sin enums, namespaces ni propiedades declaradas en los parámetros del constructor) y `noUncheckedIndexedAccess`.

Los componentes de React se escriben como arrow functions (`export const DeckList = () => { ... }`), no con `function`; lo vigila Oxlint.

Los tests van junto al código (`*.test.ts(x)`). Vitest no usa globals: importa `describe`, `it` y `expect` desde `vitest`.

## Alcance del MVP

- **Decks:** nombre y lista estructurada de cartas, construida en un deck builder que busca por nombre entre las cartas de Standard en inglés.
- **Partidas:** deck propio, deck rival, quién empezó, resultado y una nota; el torneo y la ronda son opcionales. El historial se puede editar, borrar y filtrar por deck.
- **Estadísticas:** win rate global y por matchup, siempre acompañado del número de partidas.
- **Calculadora:** probabilidad de mulligan, de empezar con una carta concreta y de tener al menos una copia en los prize cards.
- **Copia de seguridad:** exportar e importar todos los datos en JSON.

El README los menciona como ideas para más adelante, así que quedan fuera del MVP: importar y validar listas de Pokémon TCG Live, versiones de decks, detalle de cada juego en Bo3, test hands, sincronización entre dispositivos y datos del meta.

## Arquitectura

Estructura organizada por funcionalidades:

- `src/app/`: solo composición (`App.tsx`, `components/`, `router/` con el layout de pestañas y `providers/` cuando haga falta).
- `src/features/<dominio>/`: `decks`, `matches` (registro e historial), `stats` (lee de partidas y decks), `calculator`, `backup`.
- `src/shared/`: código reutilizable sin reglas de negocio (`ui/`, `hooks/`, `lib/` para el almacenamiento, `utils/` para fechas y porcentajes).

Dentro de cada funcionalidad, crea solo las carpetas que necesite: `components/` (UI usada por varias pantallas), `hooks/`, `screens/<Nombre>/index.tsx` (con su propio `components/`), `store/` (Zustand + persist), `utils/` (con tests), `types.ts` e `index.ts` como API pública.

Alias: `@/` apunta a `src/`. Usa rutas relativas dentro de una funcionalidad y `@/` para salir de ella.

Reglas de dependencias (las vigila Oxlint, en `.oxlintrc.json`):

- `app` puede importar de `features` y de `shared`.
- Una funcionalidad importa otra solo a través de su `index.ts`, sin ciclos.
- `shared` nunca importa de `features` ni de `app`.
- `utils/` contiene solo funciones puras: sin React y sin acceso al almacenamiento.

Al crear una funcionalidad nueva, añade su nombre a las expresiones de `no-restricted-imports` en `.oxlintrc.json`. Cada `override` sustituye la regla completa, así que un cambio común hay que repetirlo en cada bloque.
