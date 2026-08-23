import { Users, Clock, ShieldAlert, BadgeDollarSign, Inbox, GitBranch } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/iam/page-shell'
import { KpiCard } from '@/components/iam/kpi-card'
import { StatusBadge } from '@/components/iam/status-badge'
import {
  employees,
  accessRequests,
  sodConflicts,
  connectors,
  lifecycleEvents,
  getEmployee,
  getRole,
} from '@/data'
import { Link } from '@tanstack/react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const provisioningSeries = [
  { day: 'Aug 03', success: 18, failed: 1 },
  { day: 'Aug 04', success: 22, failed: 0 },
  { day: 'Aug 05', success: 15, failed: 2 },
  { day: 'Aug 06', success: 27, failed: 0 },
  { day: 'Aug 07', success: 20, failed: 1 },
  { day: 'Aug 08', success: 24, failed: 3 },
  { day: 'Aug 09', success: 30, failed: 1 },
  { day: 'Aug 10', success: 26, failed: 0 },
  { day: 'Aug 11', success: 31, failed: 2 },
  { day: 'Aug 12', success: 19, failed: 1 },
]

export function Overview() {
  const pendingRequests = accessRequests.filter(
    (r) => r.approvalStatus === 'pending'
  ).length
  const openConflicts = sodConflicts.filter((c) => c.status === 'open').length
  const runningLifecycle = lifecycleEvents.filter(
    (e) => e.status === 'running' || e.status === 'waiting_approval'
  ).length
  const degraded = connectors.filter((c) => c.health === 'degraded').length
  const down = connectors.filter((c) => c.health === 'down').length
  const recentEvents = [...lifecycleEvents]
    .sort(
      (a, b) =>
        new Date(b.initiatedAt).getTime() - new Date(a.initiatedAt).getTime()
    )
    .slice(0, 5)

  return (
    <PageShell
      title='Overview'
      description='Identity governance at a glance — least privilege, audited, automated.'
      actions={<Button asChild><Link to='/access-requests'>New Access Request</Link></Button>}
    >
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'>
        <KpiCard
          title='Time to Access'
          value='1.4 days'
          trend='−32% vs last quarter'
          trendPositive
          icon={<Clock className='size-4' />}
        />
        <KpiCard
          title='Active Employees'
          value={employees.filter((e) => e.status === 'active').length}
          trend={`${employees.filter((e) => e.status === 'onboarding').length} onboarding`}
          icon={<Users className='size-4' />}
        />
        <KpiCard
          title='Over-Provisioned'
          value='17'
          trend='−11 this week'
          trendPositive
          icon={<ShieldAlert className='size-4' />}
        />
        <KpiCard
          title='License Waste'
          value='$4.8k/mo'
          trend='est. reclaimable'
          icon={<BadgeDollarSign className='size-4' />}
        />
        <KpiCard
          title='Pending Requests'
          value={pendingRequests}
          trend='awaiting approval'
          icon={<Inbox className='size-4' />}
        />
        <KpiCard
          title='JML In Flight'
          value={runningLifecycle}
          trend={`${openConflicts} SoD conflicts`}
          icon={<GitBranch className='size-4' />}
        />
      </div>

      <div className='mt-4 grid grid-cols-1 gap-4 lg:grid-cols-7'>
        <Card className='col-span-1 lg:col-span-4'>
          <CardHeader>
            <CardTitle>Provisioning Activity</CardTitle>
            <CardDescription>
              Successful vs failed provisioning calls, last 10 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={280}>
              <BarChart data={provisioningSeries}>
                <CartesianGrid strokeDasharray='3 3' vertical={false} />
                <XAxis dataKey='day' fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Bar dataKey='success' name='Success' fill='#10b981' radius={[3, 3, 0, 0]} />
                <Bar dataKey='failed' name='Failed' fill='#ef4444' radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className='col-span-1 lg:col-span-3'>
          <CardHeader>
            <CardTitle>Connector Health</CardTitle>
            <CardDescription>
              {degraded} degraded · {down} down ·{' '}
              {connectors.filter((c) => c.health === 'healthy').length} healthy
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-2'>
            {connectors
              .filter((c) => c.health !== 'healthy')
              .map((c) => (
                <div
                  key={c.id}
                  className='flex items-center justify-between rounded-lg border px-3 py-2'
                >
                  <div>
                    <p className='text-sm font-medium'>{c.appId}</p>
                    <p className='text-xs text-muted-foreground'>
                      {c.type} · {c.retryCount} retries · {c.successRate}% success
                    </p>
                  </div>
                  <StatusBadge status={c.health} />
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      <Card className='mt-4'>
        <CardHeader>
          <CardTitle>Recent Lifecycle Activity</CardTitle>
          <CardDescription>Latest Joiner / Mover / Leaver events.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='divide-y'>
            {recentEvents.map((event) => {
              const employee = getEmployee(event.employeeId)
              const role = employee
                ? getRole(employee.roleIds[0])
                : undefined
              return (
                <div key={event.id} className='flex items-center gap-4 py-3'>
                  <StatusBadge status={event.type} />
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium'>
                      {employee?.name ?? event.employeeId}
                      <span className='ms-2 text-xs font-normal text-muted-foreground'>
                        {role?.name}
                      </span>
                    </p>
                    <p className='truncate text-xs text-muted-foreground'>
                      {event.reason}
                    </p>
                  </div>
                  <div className='hidden text-end sm:block'>
                    <StatusBadge status={event.status} />
                  </div>
                  <div className='hidden w-32 text-end text-xs text-muted-foreground md:block'>
                    {new Date(event.initiatedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  )
}
