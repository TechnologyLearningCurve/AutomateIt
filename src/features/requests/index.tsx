import { useMemo, useState } from 'react'
import { Check, X, Inbox } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import { accessRequests, getEmployee, getEntitlement, getApp } from '@/data'
import type { AccessRequest } from '@/types/iam'

export function AccessRequests() {
  const [requests, setRequests] = useState(accessRequests)
  const [filter, setFilter] = useState<'pending' | 'all'>('pending')

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? requests
        : requests.filter((r) => r.approvalStatus === 'pending'),
    [requests, filter]
  )

  const decide = (id: string, decision: 'approved' | 'denied') => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              approvalStatus: decision,
              approver: 'admin',
            }
          : r
      )
    )
    toast.success(
      decision === 'approved' ? 'Request approved' : 'Request denied'
    )
  }

  return (
    <PageShell
      title='Access Requests'
      description='Just-in-time and time-bound elevation requests requiring approval.'
      actions={
        <Button>
          <Inbox className='me-1 size-4' /> New request
        </Button>
      }
    >
      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'pending' | 'all')}>
        <TabsList>
          <TabsTrigger value='pending'>
            Pending (
            {
              requests.filter((r) => r.approvalStatus === 'pending').length
            }
            )
          </TabsTrigger>
          <TabsTrigger value='all'>All</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className='mt-4 rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Requester</TableHead>
              <TableHead>Entitlement</TableHead>
              <TableHead>Requested For</TableHead>
              <TableHead className="hidden lg:table-cell">Reason</TableHead>
              <TableHead className='hidden xl:table-cell'>Requested</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='text-end'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                onDecide={decide}
              />
            ))}
          </TableBody>
        </Table>
      </div>
    </PageShell>
  )
}

function RequestRow({
  request,
  onDecide,
}: {
  request: AccessRequest
  onDecide: (id: string, decision: 'approved' | 'denied') => void
}) {
  const employee = getEmployee(request.employeeId)
  const entitlement = getEntitlement(request.entitlementId)
  const app = entitlement ? getApp(entitlement.appId) : undefined
  const pending = request.approvalStatus === 'pending'

  return (
    <TableRow>
      <TableCell>
        <div>
          <p className='font-medium'>{employee?.name ?? request.employeeId}</p>
          <p className='text-xs text-muted-foreground'>
            {employee?.department}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant='secondary'>{app?.name}</Badge>
        <p className='mt-1 text-xs text-muted-foreground'>
          {entitlement?.name}
          {entitlement?.isTimeBound
            ? ` · expires ${new Date(request.expiresAt ?? '').toLocaleDateString()}`
            : ''}
        </p>
      </TableCell>
      <TableCell className='text-sm'>{request.requestedFor}</TableCell>
      <TableCell className='hidden max-w-xs text-xs text-muted-foreground lg:table-cell'>
        {request.reason}
      </TableCell>
      <TableCell className='hidden text-xs text-muted-foreground xl:table-cell'>
        {new Date(request.requestedAt).toLocaleDateString()}
      </TableCell>
      <TableCell>
        <StatusBadge status={request.approvalStatus} />
      </TableCell>
      <TableCell className='text-end'>
        {pending ? (
          <div className='flex justify-end gap-1'>
            <Button
              size='sm'
              variant='ghost'
              className='text-emerald-600'
              onClick={() => onDecide(request.id, 'approved')}
            >
              <Check className='size-4' />
            </Button>
            <Button
              size='sm'
              variant='ghost'
              className='text-red-600'
              onClick={() => onDecide(request.id, 'denied')}
            >
              <X className='size-4' />
            </Button>
          </div>
        ) : (
          <span className='text-xs text-muted-foreground'>
            {request.approver ?? '—'}
          </span>
        )}
      </TableCell>
    </TableRow>
  )
}
