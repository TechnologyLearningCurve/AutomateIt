import { Badge } from '@/components/ui/badge'

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'

const toneMap: Record<string, Tone> = {
  active: 'success',
  completed: 'success',
  approved: 'success',
  success: 'success',
  healthy: 'success',
  keep: 'success',
  running: 'info',
  queued: 'info',
  open: 'info',
  in_progress: 'info',
  busy: 'info',
  waiting: 'info',
  onboarding: 'info',

  pending: 'warning',
  retrying: 'warning',
  waiting_approval: 'warning',
  degraded: 'warning',
  escalated: 'warning',
  draft: 'warning',
  paused: 'warning',
  offboarding: 'warning',

  failed: 'danger',
  denied: 'danger',
  down: 'danger',
  error: 'danger',
  disabled: 'danger',
  expired: 'danger',
  revoke: 'danger',
  conflict: 'danger',
  high: 'danger',

  idle: 'neutral',
  skipped: 'neutral',
  archived: 'neutral',
  mitigated: 'neutral',
  medium: 'warning',
  low: 'neutral',
}

const toneClasses: Record<Tone, string> = {
  success: 'border-transparent bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  warning:
    'border-transparent bg-amber-500/15 text-amber-700 dark:text-amber-400',
  danger: 'border-transparent bg-red-500/15 text-red-700 dark:text-red-400',
  info: 'border-transparent bg-sky-500/15 text-sky-700 dark:text-sky-400',
  neutral: 'border-transparent bg-muted text-muted-foreground',
}

export function StatusBadge({ status }: { status: string }) {
  const tone = toneMap[status] ?? 'neutral'
  const label = status.replace(/_/g, ' ')
  return <Badge className={toneClasses[tone]}>{label}</Badge>
}
