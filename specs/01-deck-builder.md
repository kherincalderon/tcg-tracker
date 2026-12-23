# SPEC 01 — Deck builder

> **Estado:** Implementado
> **Depende de:** ninguna
> **Fecha:** 2026-12-23
> **Objetivo:** Crear, editar y borrar decks en un deck builder visual que busca por nombre entre las cartas de Standard en inglés.

## Por qué existe esta spec

El MVP definía un deck como "nombre y lista en texto".
Esta spec lo sustituye por una lista estructurada de cartas, construida como en el de Limitless.
También introduce la primera dependencia de red del proyecto: la API pública [TCGdex](https://tcgdex.dev).

## Alcance

**Dentro:**

- Lista de decks en `/decks`, con crear, abrir y borrar (con confirmación).
- Deck builder en `/decks/nuevo` y `/decks/:deckId`.
- Catálogo Standard en inglés, guardado en IndexedDB.
- Botón "Actualizar catálogo" con la fecha de la última descarga.
- Búsqueda de cartas solo por nombre, dentro del deck builder, con un máximo de 60 resultados.
- Añadir y quitar copias, con contador sobre 60.
- Deck agrupado en Pokémon, Trainer y Energy.
- Guardado con el botón "Guardar" y aviso al salir con cambios sin guardar.
- Caché de las miniaturas de las cartas vistas en un deck.
- Pantalla adaptable: vistas "Deck" y "Buscar" en móvil, y dos columnas desde 1024 px.
- Actualizar `README.md` y `CLAUDE.md` con la nueva definición de deck.

**Fuera de alcance (para specs futuras):**

- Validación de reglas (60 cartas, 4 copias, ACE SPEC, Basic Pokémon). Spec 02.
- Importar y exportar listas en formato Pokémon TCG Live, incluidas las siglas de los sets. Spec 02.
- Ampliar una carta a tamaño completo y cachear esa imagen.
- Filtros de búsqueda por categoría, tipo, expansión o fase.
- Test hand.
- Cartas fuera de Standard y otros idiomas.
- Versiones de decks.

## Modelo de datos

Todo vive en `src/features/decks/types.ts`.

```ts
export type CardCategory = 'Pokemon' | 'Trainer' | 'Energy'

export type Card = {
  id: string // id de TCGdex, p. ej. "sv06-130"
  name: string
  category: CardCategory
  setId: string // "sv06"
  setName: string // "Twilight Masquerade"
  number: string // "130"
  image: string | null // URL base de TCGdex, sin calidad ni extensión
  rarity: string | null // la spec 02 la usa para reconocer los ACE SPEC
  stage: string | null // solo Pokémon
  energyType: string | null // solo Energy: "Normal" es Basic Energy
}

export type DeckEntry = { card: Card; count: number }

export type Deck = {
  id: string // crypto.randomUUID()
  name: string
  entries: DeckEntry[]
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
}

export type Catalog = { cards: Card[]; downloadedAt: string }
```

**Persistencia:**

| Dato       | Dónde                            | Clave                              |
| ---------- | -------------------------------- | ---------------------------------- |
| Decks      | localStorage (Zustand `persist`) | `ptcg-tracker:decks`, `version: 1` |
| Catálogo   | IndexedDB                        | base `ptcg-tracker`, `catalog:v1`  |
| Miniaturas | Cache API (service worker)       | caché `card-thumbnails`            |

Cada `DeckEntry` guarda una copia completa de la carta.
Así un deck guardado se muestra aunque el catálogo no exista o la carta haya rotado.

**Origen de las cartas:**

- Solo GraphQL (`https://api.tcgdex.net/v2/graphql`): cartas con marca de regulación `H`, `I` o `J`, y cartas de los sets `sve` y `mee` (Basic Energy).
- Las marcas y los sets de Energy son constantes en `utils/tcgdex.ts`.

**Miniaturas:**

- La vista del deck pide `${image}/low.webp?deck`.
- El buscador pide `${image}/low.webp`.
- Una regla `runtimeCaching` en `vite.config.ts` guarda solo las URL con `?deck` (`CacheFirst`, máximo 500 entradas).
- La app no escribe ni limpia la caché por su cuenta.

## Plan de implementación

1. Crear `types.ts` y `utils/deck.ts` con tests: añadir copia, quitar copia, total y agrupado por categoría.
2. Crear `store/decks.ts` (Zustand + `persist`) con tests y convertir `DeckList` en la lista real, con borrado confirmado.
3. Añadir las rutas `/decks/nuevo` y `/decks/:deckId` con un `DeckBuilder`: nombre, guardar y aviso de cambios sin guardar (`useBlocker` y `beforeunload`).
4. Crear `utils/tcgdex.ts` (constantes de Standard y conversión a `Card`) y `utils/search.ts`, con tests.
5. Crear `src/shared/lib/idb.ts` y `store/catalog.ts`: descargar, guardar, cargar y actualizar el catálogo, con tests y `fetch` simulado.
6. Añadir al `DeckBuilder` el buscador y la vista del deck, con carga, error y recuadro para cartas sin imagen.
7. Adaptar el diseño: vistas alternables en móvil y dos columnas desde 1024 px, ampliando el ancho máximo de `TabsLayout` en el deck builder.
8. Añadir la regla `runtimeCaching` en `vite.config.ts` y actualizar `README.md` y `CLAUDE.md`.

## Criterios de aceptación

- [x] Sin decks, `/decks` muestra un estado vacío con el botón "Nuevo deck".
- [x] Un deck con nombre se puede guardar con cualquier número de cartas y sigue igual al recargar; sin nombre no se puede guardar.
- [x] Borrar un deck pide confirmación y lo quita de la lista.
- [x] Abrir un `deckId` inexistente muestra un mensaje y un enlace a `/decks`.
- [x] Salir del deck builder pide confirmación solo si hay cambios sin guardar.
- [x] No se pide nada a TCGdex hasta abrir el deck builder.
- [x] El catálogo se descarga en la primera apertura, con estado de carga, y no en las siguientes.
- [x] Si la descarga falla hay un botón "Reintentar", y un fallo al actualizar conserva el catálogo anterior.
- [x] Buscar `poke ball` encuentra las cartas con `Poké Ball` en el nombre; con menos de 2 caracteres no hay resultados.
- [x] Con más de 60 coincidencias se muestran 60 y el texto "Escribe más letras para afinar la búsqueda".
- [x] Cada resultado muestra el nombre del set y el número.
- [x] Añadir una carta aumenta su cantidad y el contador `N/60`; quitar la última copia la elimina del deck.
- [x] El deck agrupa las cartas en Pokémon, Trainer y Energy, con el total de cada grupo.
- [x] Por debajo de 1024 px se alterna entre "Deck" y "Buscar"; desde 1024 px se ven ambas.
- [x] Una carta sin imagen disponible muestra un recuadro con nombre, set y número.
- [x] Con `pnpm preview`, buscar cartas no añade nada a `card-thumbnails`.
- [x] Con `pnpm preview` y sin conexión, un deck ya visto muestra sus miniaturas y la búsqueda funciona.
- [x] `pnpm check` pasa.

## Decisiones

- **Sí:** TCGdex. No pide clave y permite CORS.
- **Sí:** catálogo completo en local. Permite buscar sin conexión.
- **No:** consultar la API en cada búsqueda. Sin conexión apenas se podría buscar.
- **Sí:** IndexedDB para el catálogo. Es un dato grande y reconstruible, y no debe competir con los decks por la cuota de localStorage.
- **No:** dependencia nueva para IndexedDB. Solo se necesita leer y escribir un valor.
- **Sí:** filtrar por marca de regulación. El filtro `legal.standard` de TCGdex añade además Basic Energy de sets antiguos, que ensucian la búsqueda.
- **Sí:** catálogo y deck builder dentro de `features/decks`. Nadie más usa las cartas.
- **No:** explorador de cartas independiente. Las cartas solo se ven dentro de un deck.
- **Sí:** búsqueda solo por nombre por ahora.
- **Sí:** en los resultados van primero los nombres que empiezan por lo escrito y después el resto, cada grupo en orden alfabético.
- **Sí:** botón "Guardar" en vez de guardado automático.
- **Sí:** cachear solo las miniaturas vistas en un deck, con una regla del service worker.
- **No:** sincronizar la caché con código propio. Añade piezas para un beneficio pequeño; una carta añadida y descartada puede quedar en caché.
- **No:** cachear todas las imágenes. Serían unos 80 MB.
- **No:** siglas de los sets por ahora. Exigen una petición REST por set y solo las necesita la spec 02.
- **No:** "Mostrar más". Afinar la búsqueda basta.
- **Sí:** se puede guardar un deck que incumpla las reglas. La validación llega en la spec 02.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| TCGdex no tiene imagen de las Basic Energy de `sve` y `mee`, ni de unas 140 cartas más. | Recuadro con nombre, set y número. |
| La rotación anual cambia las marcas legales. | Constantes en `utils/tcgdex.ts`; hay que publicar una versión nueva de la app. |
| TCGdex no responde o cambia su formato. | El catálogo y los decks guardados siguen funcionando; se descarta una respuesta que no se pueda convertir. |
| El navegador borra IndexedDB o las cachés. | El catálogo se vuelve a descargar; los decks conservan su copia de cada carta. |

## A considerar en el futuro

Lista sin compromiso: nada de esto se implementa en esta spec.

**Recortado de la primera versión:**

- **Siglas de los sets (TWM, SVI):** necesarias para importar y exportar. Previstas en la spec 02, con la petición REST por set o una tabla fija.
- **Limpieza exacta de miniaturas:** borrar al momento las que ningún deck usa. Conviene si la caché ocupa demasiado.
- **Guardar las miniaturas al pulsar "Guardar":** conviene si se nota que faltan imágenes sin conexión, porque ahora solo se guardan las ya vistas en el deck.
- **"Mostrar más" resultados:** conviene si 60 se quedan cortos al buscar.
- **Tipo de Trainer (**`trainerType`**):** para agrupar o filtrar por Supporter, Item, Tool y Stadium.

**Aplazado durante la definición:**

- Validación de reglas, importar y exportar (spec 02).
- Vista ampliada de cartas, con esa imagen en caché.
- Filtros de búsqueda por categoría, tipo, expansión y fase.
- Test hand.
- Guardado automático en lugar del botón "Guardar".
- Imágenes para las Basic Energy, que TCGdex no ofrece en `sve` y `mee`.
