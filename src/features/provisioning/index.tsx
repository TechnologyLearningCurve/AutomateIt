import { useMemo, useState } from 'react'
import { Plus, Trash2, Users } from 'lucide-react'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import {
  apps,
  entitlements,
  getApp,
  getEmployeesByScope,
  getMatchingEmployees,
  provisioningSteps,
} from '@/data'
import type { ProvisionScope, ProvisioningStep } from '@/types/iam'

const scopeLabels: Record<ProvisionScope, string> = {
  client: 'Client',
  department: 'Department',
  project: 'Project',
}

export function Provisioning() {
  const [steps, setSteps] = useState<ProvisioningStep[]>(provisioningSteps)
  const [name, setName] = useState('')
  const [scope, setScope] = useState<ProvisionScope>('department')
  const [value, setValue] = useState('')
  const [appId, setAppId] = useState('')
  const [entitlementIds, setEntitlementIds] = useState<string[]>([])
  const [enabled, setEnabled] = useState(true)

  const scopeValues = useMemo(() => getEmployeesByScope(scope), [scope])

  const appEntitlements = useMemo(
    () => entitlements.filter((e) => e.appId === appId),
    [appId]
  )

  const addStep = () => {
    if (!name.trim()) {
      toast.error('Give the step a name')
      return
    }
    if (!value) {
      toast.error(`Pick a ${scopeLabels[scope]} value`)
      return
    }
    if (!appId) {
      toast.error('Pick an application')
      return
    }
    if (entitlementIds.length === 0) {
      toast.error('Pick at least one entitlement')
      return
    }
    const step: ProvisioningStep = {
      id: `ps-${Date.now()}`,
      name: name.trim(),
      target: { scope, value },
      appId,
      entitlementIds,
      enabled,
      order: steps.length + 1,
    }
    setSteps((prev) => [...prev, step])
    setName('')
    setValue('')
    setAppId('')
    setEntitlementIds([])
    setEnabled(true)
    toast.success('Provisioning step created')
  }

  return (
    <PageShell
      title='Provisioning Steps'
      description='Define access steps assigned to employees by client, department, or project. Matching employees are provisioned automatically during lifecycle events.'
    >
      <div className='grid gap-4 lg:grid-cols-3'>
        <Card className='lg:col-span-1'>
          <CardHeader>
            <CardTitle className='text-base'>Add step</CardTitle>
            <CardDescription>
              Assign access based on a client, department, or project.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='ps-name'>Step name</Label>
              <Input
                id='ps-name'
                placeholder='e.g. Client VPN profile'
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className='space-y-2'>
              <Label>Assign based on</Label>
              <Select
                value={scope}
                onValueChange={(v) => {
                  setScope(v as ProvisionScope)
                  setValue('')
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Scope' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='client'>Client</SelectItem>
                  <SelectItem value='department'>Department</SelectItem>
                  <SelectItem value='project'>Project</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label>{scopeLabels[scope]} value</Label>
              <Select value={value} onValueChange={setValue}>
                <SelectTrigger>
                  <SelectValue
                    placeholder={`Pick a ${scopeLabels[scope].toLowerCase()}`}
                  />
                </SelectTrigger>
                <SelectContent>
                  {scopeValues.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label>Application</Label>
              <Select
                value={appId}
                onValueChange={(v) => {
                  setAppId(v)
                  setEntitlementIds([])
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Pick an app' />
                </SelectTrigger>
                <SelectContent>
                  {apps.map((app) => (
                    <SelectItem key={app.id} value={app.id}>
                      {app.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {appId && (
              <div className='space-y-2'>
                <Label>Entitlements</Label>
                <div className='space-y-1.5 rounded-lg border p-2'>
                  {appEntitlements.map((entitlement) => (
                    <label
                      key={entitlement.id}
                      className='flex cursor-pointer items-center gap-2 text-sm'
                    >
                      <Checkbox
                        checked={entitlementIds.includes(entitlement.id)}
                        onCheckedChange={(checked) =>
                          setEntitlementIds((prev) =>
                            checked
                              ? [...prev, entitlement.id]
                              : prev.filter((id) => id !== entitlement.id)
                          )
                        }
                      />
                      <span>
                        {entitlement.name}
                        <span className='ms-1 text-xs text-muted-foreground'>
                          {entitlement.scope}
                        </span>
                      </span>
                    </label>
                  ))}
                  {appEntitlements.length === 0 && (
                    <p className='text-xs text-muted-foreground'>
                      No entitlements for this app.
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className='flex items-center justify-between rounded-lg border p-3'>
              <div>
                <p className='text-sm font-medium'>Enabled</p>
                <p className='text-xs text-muted-foreground'>
                  Runs during lifecycle events
                </p>
              </div>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
            <Button className='w-full' onClick={addStep}>
              <Plus /> Add step
            </Button>
          </CardContent>
        </Card>

        <Card className='lg:col-span-2'>
          <CardHeader>
            <CardTitle className='text-base'>Step library</CardTitle>
            <CardDescription>
              Steps are evaluated against each employee&apos;s client, department,
              and project.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='rounded-lg border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Step</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className='hidden md:table-cell'>App</TableHead>
                    <TableHead>Applies to</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className='text-end'>Remove</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {steps.map((step) => {
                    const matched = getMatchingEmployees(step.target).length
                    return (
                      <TableRow key={step.id}>
                        <TableCell>
                          <p className='font-medium'>{step.name}</p>
                          {step.description && (
                            <p className='text-xs text-muted-foreground'>
                              {step.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant='outline'>
                            {scopeLabels[step.target.scope]} · {step.target.value}
                          </Badge>
                        </TableCell>
                        <TableCell className='hidden md:table-cell'>
                          {getApp(step.appId)?.name ?? step.appId}
                        </TableCell>
                        <TableCell>
                          <span className='inline-flex items-center gap-1 text-sm'>
                            <Users className='size-3.5 text-muted-foreground' />
                            {matched}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={step.enabled ? 'active' : 'paused'}
                          />
                        </TableCell>
                        <TableCell className='text-end'>
                          <Button
                            variant='ghost'
                            size='icon'
                            aria-label='Remove step'
                            onClick={() =>
                              setSteps((prev) =>
                                prev.filter((s) => s.id !== step.id)
                              )
                            }
                          >
                            <Trash2 className='size-4 text-muted-foreground' />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {steps.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className='py-8 text-center text-muted-foreground'
                      >
                        No provisioning steps yet. Add one using the form.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
