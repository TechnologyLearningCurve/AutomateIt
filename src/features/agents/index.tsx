import { useEffect, useMemo, useRef, useState } from 'react'
import {
  agents as seedAgents,
  agentRuns as seedRuns,
  getEmployee,
} from '@/data'
import type { Agent, AgentRun, ToolCall } from '@/types/iam'
import {
  BarChart3,
  Bell,
  ChevronDown,
  ClipboardCheck,
  Fingerprint,
  FlaskConical,
  KeyRound,
  Loader2,
  MessageSquare,
  Network,
  Play,
  ShieldCheck,
  Terminal,
  UserMinus,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'

const CENTER_AGENT_ID = 'agt-coordinator'
const MESH_RADIUS = 38

const roleVisuals: Record<
  string,
  { badge: string; node: string; line: string; dot: string }
> = {
  Orchestrator: {
    badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
    node: 'border-violet-500/40 text-violet-600 hover:border-violet-500 dark:text-violet-400',
    line: 'stroke-violet-500',
    dot: 'bg-violet-500',
  },
  Identity: {
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
    node: 'border-sky-500/40 text-sky-600 hover:border-sky-500 dark:text-sky-400',
    line: 'stroke-sky-500',
    dot: 'bg-sky-500',
  },
  Policy: {
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    node: 'border-emerald-500/40 text-emerald-600 hover:border-emerald-500 dark:text-emerald-400',
    line: 'stroke-emerald-500',
    dot: 'bg-emerald-500',
  },
  Provisioning: {
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    node: 'border-amber-500/40 text-amber-600 hover:border-amber-500 dark:text-amber-400',
    line: 'stroke-amber-500',
    dot: 'bg-amber-500',
  },
  Experience: {
    badge: 'bg-pink-500/15 text-pink-700 dark:text-pink-400',
    node: 'border-pink-500/40 text-pink-600 hover:border-pink-500 dark:text-pink-400',
    line: 'stroke-pink-500',
    dot: 'bg-pink-500',
  },
  Governance: {
    badge: 'bg-red-500/15 text-red-700 dark:text-red-400',
    node: 'border-red-500/40 text-red-600 hover:border-red-500 dark:text-red-400',
    line: 'stroke-red-500',
    dot: 'bg-red-500',
  },
}

const fallbackVisual = {
  badge: 'bg-muted text-muted-foreground',
  node: 'border-border text-muted-foreground',
  line: 'stroke-muted-foreground',
  dot: 'bg-muted-foreground',
}

const statusDots: Record<string, string> = {
  active: 'bg-emerald-500',
  busy: 'animate-pulse bg-sky-500',
  idle: 'bg-zinc-400 dark:bg-zinc-600',
  paused: 'bg-amber-500',
}

const agentIcons: Record<string, LucideIcon> = {
  'agt-coordinator': Network,
  'agt-idp': Fingerprint,
  'agt-entitlement': KeyRound,
  'agt-devtools': Terminal,
  'agt-collab': MessageSquare,
  'agt-qa': FlaskConical,
  'agt-business': BarChart3,
  'agt-privileged': ShieldCheck,
  'agt-notify': Bell,
  'agt-review': ClipboardCheck,
  'agt-offboard': UserMinus,
}

const agentTask: Record<string, string> = {
  'agt-coordinator': 'Manual joiner playbook run',
  'agt-idp': 'Identity sync for pending HRIS records',
  'agt-entitlement': 'Recompute entitlements and evaluate SoD',
  'agt-devtools': 'Provision developer tooling',
  'agt-collab': 'Provision collaboration workspaces',
  'agt-qa': 'Provision QA tooling bundle',
  'agt-business': 'Sync analytics and business tooling',
  'agt-privileged': 'Process elevated access grant',
  'agt-notify': 'Send experience notifications',
  'agt-review': 'Run ad-hoc access review',
  'agt-offboard': 'Process offboarding queue',
}

type ToolTemplate = { name: string; input: string; output: string }

const agentTools: Record<string, ToolTemplate[]> = {
  'agt-coordinator': [
    {
      name: 'hris.get_employee',
      input: '{ "query": "nextJoiner" }',
      output: '{ "count": 1, "status": "ready" }',
    },
    {
      name: 'playbook.select',
      input: '{ "attributes": { "role": "QA" } }',
      output: '{ "playbook": "qa-birthright" }',
    },
    {
      name: 'eventbus.dispatch',
      input: '{ "event": "joiner.playbook_selected" }',
      output: '{ "dispatched": true }',
    },
  ],
  'agt-idp': [
    {
      name: 'idp.create_user',
      input: '{ "email": "queue[0]" }',
      output: '{ "userId": "idp-9920", "status": "created" }',
    },
    {
      name: 'idp.assign_groups',
      input: '{ "groups": ["all-employees", "qa"] }',
      output: '{ "assigned": 2, "failed": 0 }',
    },
    {
      name: 'idp.enroll_mfa',
      input: '{ "methods": ["push", "totp"] }',
      output: '{ "enrolled": true }',
    },
  ],
  'agt-entitlement': [
    {
      name: 'policy.evaluate_bundle',
      input: '{ "attributes": { "dept": "QA" } }',
      output: '{ "bundle": "role-qa", "entitlements": 4 }',
    },
    {
      name: 'sod.check_conflicts',
      input: '{ "entitlementIds": [4] }',
      output: '{ "conflicts": 0 }',
    },
  ],
  'agt-devtools': [
    {
      name: 'github.invite_member',
      input: '{ "login": "queue[0]" }',
      output: '{ "invited": true }',
    },
    {
      name: 'jira.add_member',
      input: '{ "project": "checkout-revamp" }',
      output: '{ "added": true }',
    },
    {
      name: 'ide.assign_license',
      input: '{ "sku": "ultimate" }',
      output: '{ "assigned": true }',
    },
  ],
  'agt-collab': [
    {
      name: 'slack.invite_user',
      input: '{ "workspace": "acme" }',
      output: '{ "invited": true }',
    },
    {
      name: 'email.create_mailbox',
      input: '{ "domain": "acme.dev" }',
      output: '{ "mailbox": "created" }',
    },
  ],
  'agt-qa': [
    {
      name: 'testrail.add_user',
      input: '{ "role": "writer" }',
      output: '{ "added": true }',
    },
    {
      name: 'staging.grant_env',
      input: '{ "env": "staging-1" }',
      output: '{ "granted": true }',
    },
  ],
  'agt-business': [
    {
      name: 'looker.add_viewer',
      input: '{ "folder": "exec" }',
      output: '{ "added": true }',
    },
    {
      name: 'amplitude.add_analyst',
      input: '{ "project": "core" }',
      output: '{ "added": true }',
    },
  ],
  'agt-privileged': [
    {
      name: 'access.request_elevation',
      input: '{ "level": "elevated" }',
      output: '{ "approval": "required" }',
    },
    {
      name: 'vault.grant_jit',
      input: '{ "duration": "3600s" }',
      output: '{ "granted": true }',
    },
  ],
  'agt-notify': [
    {
      name: 'email.send_welcome',
      input: '{ "to": "queue[0]" }',
      output: '{ "sent": true }',
    },
    {
      name: 'slack.post_message',
      input: '{ "channel": "#welcome" }',
      output: '{ "posted": true }',
    },
  ],
  'agt-review': [
    {
      name: 'review.scan_access',
      input: '{ "scope": "all" }',
      output: '{ "flagged": 2 }',
    },
    {
      name: 'review.recommend_revoke',
      input: '{ "ids": ["ent-19", "ent-27"] }',
      output: '{ "recommendations": 2 }',
    },
  ],
  'agt-offboard': [
    {
      name: 'idp.disable_user',
      input: '{ "userId": "queue[0]" }',
      output: '{ "disabled": true }',
    },
    {
      name: 'auth.revoke_tokens',
      input: '{ "userId": "queue[0]" }',
      output: '{ "revoked": 6 }',
    },
    {
      name: 'assets.reclaim',
      input: '{ "employeeId": "queue[0]" }',
      output: '{ "laptop": true, "badge": true }',
    },
  ],
}

const genericTools: ToolTemplate[] = [
  {
    name: 'agent.status',
    input: '{ "action": "run" }',
    output: '{ "accepted": true }',
  },
  {
    name: 'agent.execute',
    input: '{ "steps": 3 }',
    output: '{ "completed": 3 }',
  },
]

export function Agents() {
  const [tab, setTab] = useState<'overview' | 'runs'>('overview')
  const [agentsState, setAgentsState] = useState<Agent[]>(seedAgents)
  const [runs, setRuns] = useState<AgentRun[]>(seedRuns)
  const [runningIds, setRunningIds] = useState<Set<string>>(new Set())
  const timersRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach((id) => clearTimeout(id))
  }, [])

  const schedule = (fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, delay)
    timersRef.current.add(id)
  }

  const runAgent = (agent: Agent, opts: { quiet?: boolean } = {}) => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const templates = agentTools[agent.id] ?? genericTools
    const willFail = Math.random() < 0.15
    const toolCalls: ToolCall[] = templates.map((t, i) => ({
      id: `tc-${runId}-${i}`,
      name: t.name,
      input: t.input,
      output: t.output,
      status: i === 0 ? 'running' : 'pending',
      durationSec: +(1 + i * 0.7).toFixed(1),
    }))
    const startedAt = new Date().toISOString()
    const run: AgentRun = {
      id: runId,
      agentId: agent.id,
      agentName: agent.name,
      task: agentTask[agent.id] ?? `Run ${agent.name}`,
      status: 'running',
      startedAt,
      toolCalls,
    }

    setRuns((prev) => [run, ...prev])
    setAgentsState((prev) =>
      prev.map((a) =>
        a.id === agent.id ? { ...a, status: 'busy' as const } : a
      )
    )
    setRunningIds((prev) => new Set(prev).add(agent.id))
    if (!opts.quiet) toast.info(`Running ${agent.name}…`)

    let step = 0
    const advance = () => {
      step += 1
      if (step >= toolCalls.length) {
        setRuns((prev) =>
          prev.map((r) => {
            if (r.id !== runId) return r
            return {
              ...r,
              status: willFail ? ('error' as const) : ('success' as const),
              toolCalls: r.toolCalls.map((tc, idx) =>
                idx === toolCalls.length - 1 && willFail
                  ? {
                      ...tc,
                      status: 'error' as const,
                      output: '{ "error": "provider_timeout" }',
                    }
                  : { ...tc, status: 'success' as const }
              ),
            }
          })
        )
        setAgentsState((prev) =>
          prev.map((a) =>
            a.id === agent.id
              ? {
                  ...a,
                  status: agent.status,
                  runsToday: a.runsToday + 1,
                  lastRun: new Date().toISOString(),
                }
              : a
          )
        )
        setRunningIds((prev) => {
          const next = new Set(prev)
          next.delete(agent.id)
          return next
        })
        if (willFail) toast.error(`${agent.name} run failed`)
        else if (!opts.quiet) toast.success(`${agent.name} run completed`)
        return
      }
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                toolCalls: r.toolCalls.map((tc, idx) =>
                  idx < step
                    ? { ...tc, status: 'success' as const }
                    : idx === step
                      ? { ...tc, status: 'running' as const }
                      : tc
                ),
              }
            : r
        )
      )
      schedule(advance, 900)
    }
    schedule(advance, 900)
  }

  const runAll = () => {
    const targets = agentsState.filter(
      (a) => a.status !== 'paused' && !runningIds.has(a.id)
    )
    if (targets.length === 0) {
      toast.info('No agents to run')
      return
    }
    targets.forEach((agent) => runAgent(agent, { quiet: true }))
    toast.info(`Running ${targets.length} agents…`)
  }

  const runningCount = runningIds.size

  return (
    <PageShell
      title='Agents'
      description='Specialized agents coordinate the JML lifecycle through an orchestrator and event bus.'
      actions={
        <Button onClick={runAll} disabled={runningCount > 0}>
          {runningCount > 0 ? (
            <Loader2 className='me-1 size-4 animate-spin' />
          ) : (
            <Play className='me-1 size-4' />
          )}
          {runningCount > 0 ? `Running ${runningCount}…` : 'Run now'}
        </Button>
      }
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as 'overview' | 'runs')}>
        <TabsList>
          <TabsTrigger value='overview'>Agent Mesh</TabsTrigger>
          <TabsTrigger value='runs'>Recent Runs</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === 'overview' ? (
        <div className='mt-4'>
          <AgentMesh
            agents={agentsState}
            runningIds={runningIds}
            onRun={runAgent}
          />
        </div>
      ) : (
        <RunList runs={runs} />
      )}
    </PageShell>
  )
}

function AgentMesh({
  agents,
  runningIds,
  onRun,
}: {
  agents: Agent[]
  runningIds: Set<string>
  onRun: (agent: Agent) => void
}) {
  const center = useMemo(
    () => agents.find((a) => a.id === CENTER_AGENT_ID) ?? agents[0],
    [agents]
  )
  const ringAgents = useMemo(
    () => agents.filter((a) => a.id !== center.id),
    [agents, center]
  )
  const positions = useMemo(
    () =>
      ringAgents.map((_, i) => {
        const angle = ((-90 + i * (360 / ringAgents.length)) * Math.PI) / 180
        return {
          x: +(50 + MESH_RADIUS * Math.cos(angle)).toFixed(3),
          y: +(50 + MESH_RADIUS * Math.sin(angle)).toFixed(3),
        }
      }),
    [ringAgents]
  )

  return (
    <div className='flex flex-col items-center'>
      <div className='relative aspect-square w-full max-w-[620px]'>
        <svg
          viewBox='0 0 100 100'
          className='absolute inset-0 size-full'
          aria-hidden='true'
        >
          <circle
            cx='50'
            cy='50'
            r={MESH_RADIUS}
            fill='none'
            strokeWidth='0.2'
            className='stroke-border'
          />
          <circle
            cx='50'
            cy='50'
            r={MESH_RADIUS}
            fill='none'
            strokeWidth='0.35'
            strokeDasharray='0.6 2.4'
            className='mesh-orbit stroke-muted-foreground/25'
          />
          <circle
            cx='50'
            cy='50'
            r={MESH_RADIUS / 2}
            fill='none'
            strokeWidth='0.2'
            strokeDasharray='1 2'
            className='stroke-muted-foreground/15'
          />
          {ringAgents.map((agent, i) => {
            const p = positions[i]
            const busy = runningIds.has(agent.id)
            return (
              <line
                key={agent.id}
                x1='50'
                y1='50'
                x2={p.x}
                y2={p.y}
                strokeLinecap='round'
                strokeWidth={busy ? 0.7 : 0.3}
                strokeDasharray={busy ? '3 3' : undefined}
                className={
                  busy
                    ? `mesh-dash ${roleVisuals[agent.role]?.line ?? fallbackVisual.line}`
                    : 'stroke-muted-foreground/20'
                }
              />
            )
          })}
        </svg>

        <MeshNode
          agent={center}
          running={runningIds.has(center.id)}
          runningCount={runningIds.size}
          onRun={onRun}
          center
        />
        {ringAgents.map((agent, i) => (
          <MeshNode
            key={agent.id}
            agent={agent}
            position={positions[i]}
            running={runningIds.has(agent.id)}
            onRun={onRun}
          />
        ))}
      </div>

      <div className='mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5'>
        {Object.entries(roleVisuals).map(([role, visual]) => (
          <span
            key={role}
            className='flex items-center gap-1.5 text-xs text-muted-foreground'
          >
            <span className={`size-2 rounded-full ${visual.dot}`} />
            {role}
          </span>
        ))}
      </div>
      <p className='mt-2 text-center text-xs text-muted-foreground/70'>
        Click an agent to trigger a run · hover for details
      </p>
    </div>
  )
}

type MeshPosition = { x: number; y: number }

function MeshNode({
  agent,
  position,
  running,
  runningCount = 0,
  onRun,
  center = false,
}: {
  agent: Agent
  position?: MeshPosition
  running: boolean
  runningCount?: number
  onRun: (agent: Agent) => void
  center?: boolean
}) {
  const visual = roleVisuals[agent.role] ?? fallbackVisual
  const Icon = agentIcons[agent.id] ?? Network
  const style = position
    ? { left: `${position.x}%`, top: `${position.y}%` }
    : undefined

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type='button'
          onClick={() => onRun(agent)}
          disabled={running}
          aria-label={`Run ${agent.name}`}
          style={style}
          className={`group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${
            position ? '' : 'top-1/2 left-1/2'
          }`}
        >
          <span
            className={`relative flex items-center justify-center ${
              center ? 'size-16' : 'size-12'
            }`}
          >
            {running && (
              <span className='absolute inset-0 animate-ping rounded-full bg-sky-500/30 motion-reduce:hidden' />
            )}
            <span
              className={`relative flex size-full items-center justify-center rounded-full border bg-background shadow-sm transition-transform group-hover:scale-110 ${
                visual.node
              } ${center ? 'bg-gradient-to-br from-violet-500/10 to-sky-500/10' : ''} ${
                agent.status === 'paused' && !running ? 'opacity-60' : ''
              }`}
            >
              {running ? (
                <Loader2
                  className={`animate-spin ${center ? 'size-7' : 'size-5'}`}
                />
              ) : (
                <Icon className={center ? 'size-7' : 'size-5'} />
              )}
              {!center && (
                <span
                  className={`absolute -end-0.5 -top-0.5 size-3 rounded-full border-2 border-background ${
                    statusDots[agent.status] ?? 'bg-zinc-400'
                  }`}
                />
              )}
            </span>
            {center && runningCount > 0 && (
              <span className='absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1 text-[10px] font-semibold text-white'>
                {runningCount}
              </span>
            )}
          </span>
          <span
            className={`truncate text-center text-[10px] leading-tight font-medium text-muted-foreground ${
              center ? 'max-w-32' : 'max-w-24'
            }`}
          >
            {agent.name}
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent className='w-64'>
        <div className='space-y-1.5'>
          <div className='flex items-center justify-between gap-2'>
            <p className='font-medium'>{agent.name}</p>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${visual.badge}`}
            >
              <span className={`size-1.5 rounded-full ${visual.dot}`} />
              {agent.role}
            </span>
          </div>
          <p className='text-xs opacity-70'>{agent.description}</p>
          <div className='grid grid-cols-3 gap-2 pt-1 text-center text-xs'>
            <div>
              <p className='font-semibold'>{agent.runsToday}</p>
              <p className='opacity-70'>runs today</p>
            </div>
            <div>
              <p className='font-semibold'>{agent.errorRate}%</p>
              <p className='opacity-70'>error rate</p>
            </div>
            <div>
              <p className='font-semibold'>
                {agent.lastRun
                  ? new Date(agent.lastRun).toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—'}
              </p>
              <p className='opacity-70'>last run</p>
            </div>
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

function RunList({ runs }: { runs: AgentRun[] }) {
  const [openRun, setOpenRun] = useState<string | null>(null)
  const sorted = useMemo(
    () =>
      [...runs].sort((a, b) =>
        (b.startedAt ?? '').localeCompare(a.startedAt ?? '')
      ),
    [runs]
  )

  return (
    <div className='mt-4 space-y-3'>
      {sorted.map((run) => {
        const employee = run.employeeId
          ? getEmployee(run.employeeId)
          : undefined
        const isOpen = openRun === run.id
        return (
          <Card key={run.id}>
            <Collapsible
              open={isOpen}
              onOpenChange={() => setOpenRun(isOpen ? null : run.id)}
            >
              <CollapsibleTrigger asChild>
                <CardHeader className='cursor-pointer pb-2'>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex items-center gap-2'>
                      {run.status === 'running' && (
                        <Loader2 className='size-4 animate-spin text-sky-500' />
                      )}
                      <CardTitle className='text-sm'>{run.task}</CardTitle>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary'>{run.agentName}</Badge>
                      {employee && (
                        <span className='text-xs text-muted-foreground'>
                          {employee.name}
                        </span>
                      )}
                      <StatusBadge status={run.status} />
                      <ChevronDown
                        className={`size-4 text-muted-foreground transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  <CardDescription>
                    Started{' '}
                    {run.startedAt
                      ? new Date(run.startedAt).toLocaleString()
                      : '—'}{' '}
                    · {run.toolCalls.length} tool calls
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent>
                  <div className='space-y-2'>
                    {run.toolCalls.map((tool) => (
                      <div
                        key={tool.id}
                        className='rounded-lg border px-3 py-2'
                      >
                        <div className='flex items-center justify-between'>
                          <code className='text-xs font-medium'>
                            {tool.name}
                          </code>
                          <div className='flex items-center gap-2'>
                            {tool.status === 'running' && (
                              <Loader2 className='size-3 animate-spin text-sky-500' />
                            )}
                            <span className='text-xs text-muted-foreground'>
                              {tool.durationSec}s
                            </span>
                            <StatusBadge status={tool.status} />
                          </div>
                        </div>
                        <div className='mt-1 grid gap-1 text-xs lg:grid-cols-2'>
                          <pre className='truncate rounded bg-muted/50 px-2 py-1 text-muted-foreground'>
                            {tool.input}
                          </pre>
                          <pre
                            className={`truncate rounded px-2 py-1 ${
                              tool.status === 'error'
                                ? 'bg-red-500/10 text-red-600'
                                : 'bg-muted/50 text-muted-foreground'
                            }`}
                          >
                            {tool.output}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        )
      })}
    </div>
  )
}
