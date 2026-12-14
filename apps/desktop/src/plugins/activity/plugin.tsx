/**
 * Activity — read-only visibility into machine-source sessions.
 *
 * Lists kanban/tool/oneshot/api_server runs via `session.list` with
 * `include_internal: true` and opens any transcript in the app's stored
 * viewer without resuming-into-focus surprises. Ships OFF by default: it
 * inventories in Capabilities ▸ Plugins and registers nothing until enabled.
 */

import './activity.css'

import {
  type HermesPlugin,
  host,
  type PaletteContribution,
  PALETTE_AREA,
  type RouteContribution,
  ROUTES_AREA,
  type SidebarNavContribution,
  SIDEBAR_NAV_AREA
} from '@hermes/plugin-sdk'

import { ActivityPage } from './view'

const LOCALES = {
  en: {
    activity: 'Activity',
    open: 'Open Activity'
  }
}

const plugin: HermesPlugin = {
  id: 'activity',
  name: 'Activity',
  description: 'Read-only feed of machine-source sessions (kanban, tool, one-shot, api_server) with transcript preview.',
  defaultEnabled: false,
  register(ctx) {
    ctx.i18n.register(LOCALES)

    const registerLabels = () =>
      ctx.registerMany([
        {
          id: 'page',
          area: ROUTES_AREA,
          data: { path: '/activity' } satisfies RouteContribution,
          render: () => <ActivityPage />
        },
        {
          id: 'nav',
          area: SIDEBAR_NAV_AREA,
          order: 55,
          data: { codicon: 'pulse', label: ctx.i18n.t('activity'), path: '/activity' } satisfies SidebarNavContribution
        },
        {
          id: 'open',
          area: PALETTE_AREA,
          data: {
            id: 'activity.open',
            label: ctx.i18n.t('open'),
            keywords: ['activity', 'internal', 'kanban', 'tool', 'oneshot', 'machine'],
            run: () => host.navigate('/activity')
          } satisfies PaletteContribution
        }
      ])

    let disposeLabels = registerLabels()

    ctx.i18n.onLocaleChange(() => {
      disposeLabels()
      disposeLabels = registerLabels()
    })
  }
}

export default plugin
