import { redirect, type RouteObject } from 'react-router'
import { Backup } from '@/features/backup'
import { Calculator } from '@/features/calculator'
import { DeckBuilder, DeckList } from '@/features/decks'
import { MatchList } from '@/features/matches'
import { StatsOverview } from '@/features/stats'
import { NotFound } from './NotFound'
import { TabsLayout } from './TabsLayout'

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: TabsLayout,
    children: [
      { index: true, loader: () => redirect('/partidas') },
      { path: 'partidas', Component: MatchList },
      { path: 'decks', Component: DeckList },
      { path: 'decks/nuevo', Component: DeckBuilder, handle: { isWide: true } },
      { path: 'decks/:deckId', Component: DeckBuilder, handle: { isWide: true } },
      { path: 'estadisticas', Component: StatsOverview },
      { path: 'calculadora', Component: Calculator },
      { path: 'respaldo', Component: Backup },
      { path: '*', Component: NotFound },
    ],
  },
]
