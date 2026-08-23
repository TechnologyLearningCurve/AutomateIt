import { useState } from 'react'
import { AlertTriangle, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { reviewCampaigns, sodConflicts, getEmployee } from '@/data'

export function AccessReviews() {
  return (
    <PageShell
      title='Access Reviews'
      description='Certification campaigns, manager attestation, and separation-of-duties controls.'
    >
      <Tabs defaultValue='campaigns' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='campaigns'>Campaigns</TabsTrigger>
          <TabsTrigger value='sod'>SoD Conflicts</TabsTrigger>
        </TabsList>

        <TabsContent value='campaigns'>
          <CampaignList />
        </TabsContent>

        <TabsContent value='sod'>
          <SoDTable />
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}

function CampaignList() {
  return (
    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
      {reviewCampaigns.map((campaign) => (
        <Card key={campaign.id}>
          <CardHeader className='pb-2'>
            <div className='flex items-center justify-between'>
              <CardTitle className='text-base'>{campaign.name}</CardTitle>
              <StatusBadge status={campaign.status} />
            </div>
            <CardDescription>
              Owner: {campaign.owner} · Deadline:{' '}
              {new Date(campaign.deadline).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div>
              <div className='mb-1 flex justify-between text-xs text-muted-foreground'>
                <span>
                  {campaign.progress.decided}/{campaign.progress.total} decided
                </span>
                <span>
                  {Math.round(
                    (campaign.progress.decided / campaign.progress.total) * 100
                  )}
                  %
                </span>
              </div>
              <Progress
                value={
                  (campaign.progress.decided / campaign.progress.total) * 100
                }
              />
            </div>
            {campaign.status === 'in_progress' && (
              <ReviewQueue campaignId={campaign.id} />
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function ReviewQueue({ campaignId }: { campaignId: string }) {
  const campaign = reviewCampaigns.find((c) => c.id === campaignId)
  const items = campaign?.items.filter((i) => i.decision === 'pending') ?? []
  const [pending, setPending] = useState(items)
  if (!campaign) return null

  const decide = (id: string) => {
    setPending((prev) => prev.filter((i) => i.id !== id))
  }

  if (pending.length === 0) {
    return (
      <p className='rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground'>
        No pending attestations in this campaign.
      </p>
    )
  }

  return (
    <div className='space-y-2'>
      <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
        Pending attestations
      </p>
      {pending.map((item) => {
        const employee = getEmployee(item.employeeId)
        return (
          <div
            key={item.id}
            className='rounded-lg border px-3 py-2 text-sm'
          >
            <p className='font-medium'>
              {employee?.name}
              <span className='ms-2 text-xs font-normal text-muted-foreground'>
                {item.appName} · {item.entitlementName}
              </span>
            </p>
            <div className='mt-1 flex gap-1'>
              <Button
                size='sm'
                variant='outline'
                onClick={() => decide(item.id)}
              >
                <Check className='me-1 size-3 text-emerald-600' /> Keep
              </Button>
              <Button
                size='sm'
                variant='outline'
                onClick={() => decide(item.id)}
              >
                <X className='me-1 size-3 text-red-600' /> Revoke
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SoDTable() {
  const [conflicts, setConflicts] = useState(sodConflicts)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Separation of Duties</CardTitle>
        <CardDescription>
          Automated detection of conflicting entitlement combinations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Entitlement A</TableHead>
                <TableHead>Entitlement B</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead className="hidden lg:table-cell">Detected</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='text-end'>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conflicts.map((conflict) => {
                const employee = getEmployee(conflict.employeeId)
                const open = conflict.status === 'open'
                return (
                  <TableRow key={conflict.id}>
                    <TableCell>
                      <p className='font-medium'>{employee?.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {employee?.department}
                      </p>
                    </TableCell>
                    <TableCell className='text-sm'>
                      <Badge variant='secondary'>{conflict.entitlementA}</Badge>
                    </TableCell>
                    <TableCell className='text-sm'>
                      <Badge variant='secondary'>{conflict.entitlementB}</Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={conflict.severity} />
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                      {new Date(conflict.detectedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={conflict.status} />
                    </TableCell>
                    <TableCell className='text-end'>
                      {open ? (
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => {
                            setConflicts((prev) =>
                              prev.map((c) =>
                                c.id === conflict.id
                                  ? { ...c, status: 'mitigated' }
                                  : c
                              )
                            )
                          }}
                        >
                          Mitigate
                        </Button>
                      ) : (
                        <AlertTriangle className='ms-auto size-4 text-muted-foreground' />
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
