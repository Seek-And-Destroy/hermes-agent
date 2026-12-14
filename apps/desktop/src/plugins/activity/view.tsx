/**
 * Activity page: read-only list of machine-source sessions (kanban workers,
 * tool integrations, one-shot runs, api_server) for the window's profile.
 * Clicking a row opens its transcript through `host.openSession` — the app's
 * stored-session viewer; nothing here mutates a session.
 */

import { host, useQuery } from '@hermes/plugin-sdk'

import { activityQueryKey, type ActivitySessionRow, fetchActivitySessions } from './api'

const LABELS = {
  empty: 'No machine sessions yet.',
  error: 'Activity unavailable — no live gateway.',
  loading: 'Loading…'
}

function formatStartedAt(value: number | null): string {
  if (!value) {
    return ''
  }

  return new Date(value * 1000).toLocaleString()
}

export function ActivityPage() {
  const query = useQuery({
    queryFn: fetchActivitySessions,
    queryKey: activityQueryKey,
    refetchInterval: 30_000
  })

  if (query.isPending) {
    return <div className="hermes-activity-status">{LABELS.loading}</div>
  }

  if (query.isError) {
    return <div className="hermes-activity-status">{LABELS.error}</div>
  }

  const sessions = query.data.sessions

  if (sessions.length === 0) {
    return <div className="hermes-activity-status">{LABELS.empty}</div>
  }

  return (
    <div className="hermes-activity-list">
      {sessions.map(row => (
        <button
          className="hermes-activity-row"
          key={row.id}
          type="button"
          onClick={() => void host.openSession(row.session_id)}>
          <span className="hermes-activity-title">{row.title || row.session_id}</span>
          <span className="hermes-activity-meta">
            {row.source} · {row.message_count} · {formatStartedAt(row.started_at)}
          </span>
        </button>
      ))}
    </div>
  )
}
