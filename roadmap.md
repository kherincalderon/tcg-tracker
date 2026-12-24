# Roadmap del MVP

Vista a grandes rasgos de lo que falta para terminar el MVP de PTCG Tracker. El detalle de cada funcionalidad vive en su spec (`specs/`) y el alcance, en `README.md`.

Última actualización: 2026-12-23.

## Ya está hecho

- [x] Base del proyecto: herramientas, navegación por pestañas y PWA.
- [x] Decks: deck builder, catálogo Standard y miniaturas sin conexión ([spec 01](specs/01-deck-builder.md)).

## Pendiente

Las secciones están en el orden recomendado. Los números de spec son provisionales.

### 0. Cerrar la spec 01

- [ ] Fusionar `spec-01-deck-builder` en `main`.

### 1. Partidas (spec 02)

Depende de: decks.

- [ ] Registrar partida: deck propio, deck rival, quién empezó, resultado y nota.
- [ ] Torneo y ronda opcionales.
- [ ] Historial, con edición y borrado.
- [ ] Filtro del historial por deck.

### 2. Estadísticas (spec 03)

Depende de: partidas.

- [ ] Win rate global, con el número de partidas.
- [ ] Win rate por matchup, con el número de partidas.

### 3. Calculadora (spec 04)

Depende de: decks. Se puede hacer en paralelo con las partidas.

- [ ] Probabilidad de mulligan.
- [ ] Probabilidad de empezar con una carta concreta.
- [ ] Probabilidad de tener al menos una copia en los prize cards.

### 4. Copia de seguridad (spec 05)

Depende de: decks y partidas, para que el formato del JSON incluya todos los datos.

- [ ] Exportar todos los datos en JSON.
- [ ] Importar una copia de seguridad.

### 5. Publicación

- [ ] Desplegar en Cloudflare Pages.
- [ ] Probar la versión publicada en un móvil: instalación, uso sin conexión y aviso de actualización.
- [ ] Actualizar el estado del proyecto en `README.md` y `CLAUDE.md`.

## Por decidir

- [ ] **Validación de reglas del deck** (60 cartas, 4 copias, ACE SPEC, Basic Pokémon). La spec 01 la deja para una "spec 02", pero no aparece en el alcance del MVP. Si entra, afecta a la calculadora, que así podría contar con decks de 60 cartas.

## Fuera del MVP

- Importar y validar listas de Pokémon TCG Live.
- Versiones de decks.
- Detalle de cada juego en Bo3.
- Test hands.
- Sincronización entre dispositivos.
- Datos del meta.
