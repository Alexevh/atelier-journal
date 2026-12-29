import type { Idea, Project } from '../types'
import type { HubEvent, HubSummaryInput } from './hub-client'

export const HUB_APP_ID = 'atelier-journal'

/** Local calendar day of a timestamp, as yyyy-mm-dd. */
function dayOf(timestamp: number): string {
  const d = new Date(timestamp)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Activity summary for Personal Hub: what was recorded and when, plus work titles.
 * Images, notes, dimensions and certificates never leave the app. Texts are in Spanish, the hub's language.
 */
export function hubSummary(projects: Project[], ideas: Idea[]): HubSummaryInput {
  const events = new Map<string, HubEvent>()
  // Duplicating a work also copies its entries (same ids): the oldest work keeps them.
  for (const p of [...projects].sort((a, b) => a.createdAt - b.createdAt)) {
    const title = `«${(p.title || 'Sin título').slice(0, 200)}»`
    const add = (id: string, date: string, description: string, category: string) => {
      if (!events.has(id)) events.set(id, { id, date, description, category })
    }
    add(`obra-${p.id}`, dayOf(p.createdAt), `Obra iniciada: ${title}`, 'obra')
    for (const e of p.entries) add(`sesion-${e.id}`, e.date, `Sesión de pintura en ${title}`, 'pintura')
    if (p.status === 'finished' || p.status === 'sold') {
      // There is no completion date: the last session is the closest record.
      const last = p.entries.map((e) => e.date).filter(Boolean).sort().pop()
      add(`terminada-${p.id}`, last ?? dayOf(p.createdAt), `Obra terminada: ${title}`, 'obra')
    }
  }
  for (const i of ideas) events.set(`idea-${i.id}`, { id: `idea-${i.id}`, date: dayOf(i.createdAt), description: 'Idea anotada', category: 'idea' })
  return {
    appId: HUB_APP_ID,
    appName: 'Atelier',
    appDescription: 'Diario del proceso de cada pintura al óleo.',
    appUrl: 'https://alexevh.github.io/atelier-journal/',
    icon: 'palette',
    stats: {
      'Obras en curso': projects.filter((p) => p.status === 'in_progress').length,
      'Obras terminadas': projects.filter((p) => p.status === 'finished' || p.status === 'sold').length,
      'Ideas guardadas': ideas.filter((i) => i.status !== 'archived').length,
    },
    recentEvents: [...events.values()],
  }
}
