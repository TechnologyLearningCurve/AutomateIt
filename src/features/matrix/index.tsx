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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import { roles, policyRules, entitlements, getApp } from '@/data'

export function Matrix() {
  return (
    <PageShell
      title='Role Matrix & Policies'
      description='Birthright bundles per role, elevated requestable entitlements, and the policy rule engine with versioning.'
      actions={<Button variant='outline'>Version history</Button>}
    >
      <Tabs defaultValue='matrix' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='matrix'>Role Matrix</TabsTrigger>
          <TabsTrigger value='policies'>Policy Rules</TabsTrigger>
        </TabsList>

        <TabsContent value='matrix'>
          <div className='space-y-4'>
            {roles.map((role) => (
              <Card key={role.id}>
                <CardHeader className='pb-2'>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div>
                      <CardTitle className='flex items-center gap-2'>
                        {role.name}
                        <StatusBadge status={role.level} />
                      </CardTitle>
                      <CardDescription className='mt-1 max-w-2xl'>
                        {role.description}
                      </CardDescription>
                    </div>
                    <Button variant='outline' size='sm'>
                      Edit role
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className='grid gap-4 lg:grid-cols-2'>
                  <div>
                    <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                      Baseline (birthright)
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {role.baselineEntitlementIds.map((id) => (
                        <EntitlementChip key={id} entitlementId={id} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                      Elevated / requestable (approval)
                    </p>
                    <div className='flex flex-wrap gap-1.5'>
                      {role.elevatedEntitlementIds.length ? (
                        role.elevatedEntitlementIds.map((id) => (
                          <EntitlementChip key={id} entitlementId={id} />
                        ))
                      ) : (
                        <span className='text-sm text-muted-foreground'>
                          None
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='lg:col-span-2'>
                    <p className='text-xs text-muted-foreground'>
                      <span className='font-semibold'>Restrictions: </span>
                      {role.restrictions}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='policies'>
          <div className='rounded-lg border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-24'>Version</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead className='hidden lg:table-cell'>Author</TableHead>
                  <TableHead className='hidden xl:table-cell'>Updated</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {policyRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className='font-mono text-xs'>
                      v{rule.version}
                    </TableCell>
                    <TableCell className='font-mono text-xs'>
                      {rule.condition}
                    </TableCell>
                    <TableCell className='max-w-md text-xs'>
                      {rule.action}
                    </TableCell>
                    <TableCell className='hidden text-sm lg:table-cell'>
                      {rule.createdBy}
                    </TableCell>
                    <TableCell className='hidden text-xs text-muted-foreground xl:table-cell'>
                      {new Date(rule.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={rule.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}

function EntitlementChip({ entitlementId }: { entitlementId: string }) {
  const entitlement = entitlements.find((e) => e.id === entitlementId)
  if (!entitlement) return null
  const app = getApp(entitlement.appId)
  return (
    <Badge variant='outline' className='gap-1'>
      <span>{app?.name ?? entitlement.appId}</span>
      <span className='text-muted-foreground'>·</span>
      <span>{entitlement.name}</span>
      {entitlement.isTimeBound && (
        <span className='text-muted-foreground'>
          · {entitlement.defaultExpiryDays}d
        </span>
      )}
    </Badge>
  )
}
