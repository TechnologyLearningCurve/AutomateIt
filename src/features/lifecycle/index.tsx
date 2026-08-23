import { useMemo, useState } from 'react'
import { ChevronDown, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import { lifecycleEvents, getEmployee } from '@/data'
import type { AgentStep } from '@/types/iam'

type Filter = 'all' | 'joiner' | 'mover' | 'leaver'

const stepTone: Record<AgentStep['status'], string> = {
  success: 'bg-emerald-500',
  running: 'bg-sky-500 animate-pulse',
  retrying: 'bg-amber-500 animate-pulse',
  escalated: 'bg-amber-500',
  failed: 'bg-red-500',
  pending: 'bg-muted',
  skipped: 'bg-muted',
}

export function Lifecycle() {
  const [filter, setFilter] = useState<Filter>('all')

  const events = useMemo(
    () =>
      [...lifecycleEvents]
        .filter((e) => filter === 'all' || e.type === filter)
        .sort(
          (a, b) =>
            new Date(b.initiatedAt).getTime() -
            new Date(a.initiatedAt).getTime()
        ),
    [filter]
  )

  return (
    <PageShell
      title='JML Lifecycle'
      description='Automated Joiner–Mover–Leaver pipelines with multi-agent orchestration, retries, and escalations.'
    >
      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList>
          <TabsTrigger value='all'>All</TabsTrigger>
          <TabsTrigger value='joiner'>Joiners</TabsTrigger>
          <TabsTrigger value='mover'>Movers</TabsTrigger>
          <TabsTrigger value='leaver'>Leavers</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className='mt-4 space-y-4'>
        {events.map((event) => {
          const employee = getEmployee(event.employeeId)
          return (
            <Card key={event.id}>
              <CardHeader className='pb-2'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <CardTitle className='text-base'>
                      {employee?.name ?? event.employeeId}
                    </CardTitle>
                    <StatusBadge status={event.type} />
                    <StatusBadge status={event.status} />
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    {new Date(event.initiatedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <CardDescription>{event.reason}</CardDescription>
              </CardHeader>
              <CardContent>
                <StepTimeline steps={event.steps} />
              </CardContent>
            </Card>
          )
        })}
        {events.length === 0 && (
          <p className='py-8 text-center text-muted-foreground'>
            No {filter} events in this view.
          </p>
        )}
      </div>
    </PageShell>
  )
}

function StepTimeline({ steps }: { steps: AgentStep[] }) {
  const [open, setOpen] = useState(true)
  const visible = open ? steps : steps.slice(0, 3)

  return (
    <div>
      <ol className='space-y-0'>
        {visible.map((step, index) => (
          <li key={step.id} className='relative flex gap-3 pb-5 last:pb-0'>
            {index < visible.length - 1 && (
              <span
                className={`absolute top-4 left-[5px] h-full w-px ${
                  step.status === 'success' ? 'bg-emerald-500/50' : 'bg-border'
                }`}
              />
            )}
            <span
              className={`relative mt-1.5 size-2.5 shrink-0 rounded-full ${stepTone[step.status]}`}
            />
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center justify-between gap-1'>
                <p className='text-sm font-medium'>
                  <span className='text-muted-foreground'>{step.agentName}:</span>{' '}
                  {step.task}
                  {step.target && (
                    <Badge variant='outline' className='ms-2 text-xs'>
                      {step.target.scope} · {step.target.value}
                    </Badge>
                  )}
                </p>
                <div className='flex items-center gap-2'>
                  {step.status === 'running' && (
                    <Loader2 className='size-3 animate-spin text-sky-500' />
                  )}
                  {step.status === 'retrying' && (
                    <Badge variant='outline' className='text-amber-600'>
                      attempt {step.attempts}
                    </Badge>
                  )}
                  <StatusBadge status={step.status} />
                </div>
              </div>
              {step.result && (
                <p className='mt-0.5 text-xs text-muted-foreground'>
                  {step.result}
                </p>
              )}
              {step.error && (
                <p className='mt-0.5 font-mono text-xs text-red-600'>
                  {step.error}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {steps.length > 3 && (
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <Button variant='ghost' size='sm' className='mt-1'>
              <ChevronDown
                className={`me-1 size-4 transition-transform ${
                  open ? 'rotate-180' : ''
                }`}
              />
              {open ? 'Show fewer steps' : `Show all ${steps.length} steps`}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent />
        </Collapsible>
      )}
    </div>
  )
}
