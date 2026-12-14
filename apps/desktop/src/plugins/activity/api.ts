/**
 * Activity data layer: one RPC door, one query key.
 *
 * `session.list` with `scope: 'stored'` + `include_internal: true` returns the
 * machine-source rows (kanban/tool/oneshot, api_server) the human picker omits,
 * read-only — the listing never adopts a transcript (gateway/session_listing.py).
 * Through `host.getGateway()` so the request rides the window's live gateway,
 * exactly like every other SDK-consumer plugin.
 */

import { host, queryClient } from '@hermes/plugin-sdk'

export interface ActivitySessionRow {
  id: string
  session_id: string
  title: string
  source: string | null
  started_at: number | null
  message_count: number
  model: string | null
  running: boolean
}

interface SessionListResponse {
  sessions: ActivitySessionRow[]
  scope: string
  next_cursor?: string | null
}

export const activityQueryKey = ['activity', 'sessions'] as const

export async function fetchActivitySessions(): Promise<SessionListResponse> {
  const gateway = host.getGateway()

  if (!gateway) {
    throw new Error('Activity: no live gateway connection')
  }

  return gateway.request<SessionListResponse>('session.list', {
    scope: 'stored',
    include_internal: true,
    picker: true,
    limit: 200
  })
}

export function invalidateActivitySessions(): void {
  void queryClient.invalidateQueries({ queryKey: activityQueryKey })
}
