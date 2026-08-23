import { useMemo, useState } from 'react'
import { Eye, Search } from 'lucide-react'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  employees,
  getRole,
  getEmployeeApps,
  getManager,
} from '@/data'
import type { Employee } from '@/types/iam'

export function Employees() {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [deptFilter, setDeptFilter] = useState<string>('all')
  const [selected, setSelected] = useState<Employee | null>(null)

  const departments = useMemo(
    () => [...new Set(employees.map((e) => e.department))].sort(),
    []
  )

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const matchesQuery =
        !query ||
        e.name.toLowerCase().includes(query.toLowerCase()) ||
        e.email.toLowerCase().includes(query.toLowerCase())
      const matchesRole =
        roleFilter === 'all' || e.roleIds.includes(roleFilter)
      const matchesDept =
        deptFilter === 'all' || e.department === deptFilter
      return matchesQuery && matchesRole && matchesDept
    })
  }, [query, roleFilter, deptFilter])

  return (
    <PageShell
      title='Employees'
      description='Search identities and inspect the full access map for any employee.'
    >
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <Search className='absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            placeholder='Search name or email...'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className='w-64 ps-8'
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Role' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All roles</SelectItem>
            {getAllRoles().map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Department' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className='rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>ABAC Context</TableHead>
              <TableHead className='hidden xl:table-cell'>Manager</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='text-end'>Access Map</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>
                  <div>
                    <p className='font-medium'>{employee.name}</p>
                    <p className='text-xs text-muted-foreground'>
                      {employee.email}
                    </p>
                  </div>
                </TableCell>
                <TableCell>{employee.department}</TableCell>
                <TableCell>
                  <div className='flex flex-wrap gap-1'>
                    {employee.roleIds.map((id) => (
                      <Badge key={id} variant='secondary'>
                        {getRole(id)?.name}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className='max-w-56 text-xs text-muted-foreground'>
                  {employee.location} · {employee.seniority} ·{' '}
                  {employee.employmentType} · {employee.clearance}
                </TableCell>
                <TableCell className='hidden text-sm xl:table-cell'>
                  {getManager(employee.id)?.name ?? '—'}
                </TableCell>
                <TableCell>
                  <StatusBadge status={employee.status} />
                </TableCell>
                <TableCell className='text-end'>
                  <Button
                    variant='ghost'
                    size='icon'
                    aria-label={`View access for ${employee.name}`}
                    onClick={() => setSelected(employee)}
                  >
                    <Eye className='size-4' />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className='w-full overflow-y-auto sm:max-w-xl'>
          {selected && <EmployeeAccessMap employee={selected} />}
        </SheetContent>
      </Sheet>
    </PageShell>
  )
}

function getAllRoles() {
  const ids = new Set<string>()
  employees.forEach((e) => e.roleIds.forEach((id) => ids.add(id)))
  return [...ids].map((id) => getRole(id)!).filter(Boolean)
}

function EmployeeAccessMap({ employee }: { employee: Employee }) {
  const apps = getEmployeeApps(employee)
  return (
    <div className='space-y-4'>
      <SheetHeader>
        <SheetTitle>{employee.name}</SheetTitle>
        <SheetDescription>{employee.email}</SheetDescription>
      </SheetHeader>

      <div className='grid grid-cols-2 gap-3 text-sm'>
        <InfoRow label='Department' value={employee.department} />
        <InfoRow label='Location' value={employee.location} />
        <InfoRow label='Seniority' value={employee.seniority} />
        <InfoRow label='Employment' value={employee.employmentType} />
        <InfoRow label='Project' value={employee.project} />
        <InfoRow label='Clearance' value={employee.clearance} />
        <InfoRow label='Manager' value={getManager(employee.id)?.name ?? '—'} />
        <InfoRow label='Status' value={employee.status} />
      </div>

      <div>
        <h4 className='mb-2 text-sm font-semibold'>Roles</h4>
        <div className='flex flex-wrap gap-1.5'>
          {employee.roleIds.map((id) => (
            <Badge key={id} variant='secondary'>
              {getRole(id)?.name}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h4 className='mb-2 text-sm font-semibold'>
          Access Map · {apps.length} apps
        </h4>
        <div className='space-y-2'>
          {apps.map(({ app, entitlements }) => (
            <div key={app.id} className='rounded-lg border p-3'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium'>{app.name}</p>
                <Badge variant='outline'>{app.connectorType}</Badge>
              </div>
              <div className='mt-2 flex flex-wrap gap-1'>
                {entitlements.map((e) => (
                  <Badge key={e.id} variant='secondary'>
                    {e.name}
                    {e.isTimeBound && ' · time-bound'}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className='mb-2 text-sm font-semibold'>Source</h4>
        <p className='text-xs text-muted-foreground'>
          Entitlements derived from role matrix + policy engine. Elevations are
          JIT and time-bound; every change is recorded in the audit log.
        </p>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-md bg-muted/50 px-3 py-2'>
      <p className='text-xs text-muted-foreground'>{label}</p>
      <p className='font-medium capitalize'>{value}</p>
    </div>
  )
}
