# PTCG Tracker

Diario de partidas y calculadora de probabilidades para jugadores de Pokémon TCG.

Registra tus partidas entre rondas y descubre contra qué decks ganas o pierdes. Funciona sin conexión y guarda los datos en tu dispositivo: no necesita cuenta ni servidor propio. Solo necesita red para descargar las cartas y sus imágenes desde [TCGdex](https://tcgdex.dev).

> Estado: MVP en desarrollo.

## Funcionalidades del MVP

- **Decks:** crea, edita y borra decks en un deck builder visual que busca por nombre entre las cartas de Standard en inglés. Muestra las cartas agrupadas en Pokémon, Trainer y Energy.
- **Partidas:** registra tu deck, el deck rival, quién empezó, el resultado y una nota. El torneo y la ronda son opcionales.
- **Historial:** consulta, edita, borra y filtra partidas por deck.
- **Estadísticas:** win rate general y por matchup, siempre con el número de partidas.
- **Calculadora:** probabilidad de mulligan, de abrir con una carta y de tener al menos una copia en los prize cards.
- **Respaldo:** exporta e importa tus datos en JSON.

## Stack

- Vite, React y TypeScript
- React Compiler
- Tailwind CSS
- React Router
- Zustand con `persist` (localStorage)
- IndexedDB para el catálogo de cartas
- [TCGdex](https://tcgdex.dev) como origen de las cartas
- vite-plugin-pwa
- Vitest
- Oxlint
- Cloudflare Pages

## Estructura

```text
src/
├── app/                    # Composición: une los features
│   ├── App.tsx
│   ├── components/         # UI global, como el aviso de actualización
│   ├── router/             # Rutas y layout con tabs
│   └── providers/          # Cuando haga falta
│
├── features/               # Un folder por dominio
│   ├── decks/
│   ├── matches/            # Registro e historial
│   │   ├── components/     # UI usada por varias pantallas
│   │   ├── hooks/          # Lógica con React
│   │   ├── screens/
│   │   │   ├── MatchList/
│   │   │   │   ├── index.tsx
│   │   │   │   └── components/
│   │   │   └── MatchForm/
│   │   │       └── index.tsx
│   │   ├── store/          # Zustand + persist
│   │   ├── utils/          # Funciones puras y sus tests
│   │   ├── types.ts
│   │   └── index.ts        # API pública
│   ├── stats/              # Lee de matches y decks
│   ├── calculator/         # Probabilidades
│   └── backup/             # Exportar e importar JSON
│
├── test/                   # Configuración de Vitest
│
└── shared/                 # Reutilizable, sin reglas de negocio
    ├── ui/
    ├── hooks/
    ├── lib/                # Almacenamiento (IndexedDB)
    └── utils/              # Fechas, porcentajes

specs/                      # Una spec por funcionalidad
```

Cada feature crea solo las carpetas que necesita.

Reglas de dependencia:

- `app` puede importar de `features` y `shared`.
- Un feature importa de otro solo por su `index.ts`, sin ciclos.
- `shared` no importa de `features` ni de `app`.
- `utils/` contiene funciones puras, sin React ni acceso al storage.

## Desarrollo

Requiere Node.js 24.15 o superior (dentro de la 24), o 26 en adelante, y pnpm.

```bash
pnpm install
pnpm dev
```

| Comando                         | Qué hace                      |
| ------------------------------- | ----------------------------- |
| `pnpm check`                    | Formato, lint, tests y build. |
| `pnpm test` / `pnpm test:watch` | Tests con Vitest.             |
| `pnpm lint` / `pnpm lint:fix`   | Lint con Oxlint.              |
| `pnpm format`                   | Formato con Oxfmt.            |

## Cómo se desarrolla

Cada funcionalidad parte de una spec en `specs/`, que se define con `/spec` y se implementa con `/spec-impl`. El flujo completo está en `CLAUDE.md`.

Para probar la PWA sin conexión, usa la versión de producción:

```bash
pnpm build
pnpm preview
```

## Tus datos

Todo se guarda en el navegador. Si borras sus datos o cambias de dispositivo, pierdes la información, así que exporta un respaldo con frecuencia.

| Dato                  | Dónde        | Sin conexión                                   |
| --------------------- | ------------ | ---------------------------------------------- |
| Decks                 | localStorage | Siempre disponibles.                           |
| Catálogo de cartas    | IndexedDB    | Disponible tras abrir una vez el deck builder. |
| Miniaturas de un deck | Cache API    | Las que ya has visto en la vista del deck.     |

El catálogo se actualiza a mano con el botón "Actualizar catálogo". Cuando rota Standard hay que publicar una versión nueva de la app, porque las marcas de regulación están en el código.

## Ideas para después

- Importar y validar listas de Pokémon TCG Live
- Versiones de decks
- Detalle por juego en partidas Bo3
- Test hands
- Sincronización entre dispositivos
- Datos del meta

## Aviso

Proyecto de fans, no oficial. No está afiliado, respaldado ni patrocinado por Nintendo, Creatures Inc., GAME FREAK ni The Pokémon Company.
