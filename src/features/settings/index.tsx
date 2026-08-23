import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { apps } from '@/data'

const appOwners = [
  { appId: 'github', owner: 'David Okafor', guardrails: 'Team scoped, no org admin', review: 'Quarterly' },
  { appId: 'jira', owner: 'Grace Adeyemi', guardrails: 'Project scoped', review: 'Quarterly' },
  { appId: 'slack', owner: 'Sofia Ricci', guardrails: 'External invites require approval', review: 'Semi-annual' },
  { appId: 'aws-dev', owner: 'Elena Vasquez', guardrails: 'Dev only, MFA enforced', review: 'Quarterly' },
  { appId: 'looker', owner: 'Marcus Webb', guardrails: 'Export requires justification', review: 'Semi-annual' },
  { appId: 'email', owner: 'Sofia Ricci', guardrails: 'Distribution list changes audited', review: 'Annual' },
]

const sodRules = [
  { id: 'sod-rule-1', entitlementA: 'Prod AWS Role', entitlementB: 'Prod Cluster Admin', severity: 'high', enforce: true },
  { id: 'sod-rule-2', entitlementA: 'Jira Project Admin', entitlementB: 'Sensitive Data Export', severity: 'medium', enforce: true },
  { id: 'sod-rule-3', entitlementA: 'Dev AWS Role', entitlementB: 'Prod AWS Role', severity: 'low', enforce: false },
]

export function Settings() {
  return (
    <PageShell
      title='Settings & Delegation'
      description='App owners, approval policies, and governance controls. UI changes route through the policy engine.'
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Approval Policies</CardTitle>
            <CardDescription>
              Default approval requirements by access sensitivity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                label: 'Elevated entitlements',
                desc: 'Prod, admin, and export scopes require manager + security approval.',
                on: true,
              },
              {
                label: 'Just-in-time grants',
                desc: 'Time-bound elevations expire automatically; no standing prod access.',
                on: true,
              },
              {
                label: 'Contractor & intern guardrails',
                desc: 'Restricted roles start read-only and require extra review.',
                on: true,
              },
              {
                label: 'Automatic expiry grace',
                desc: 'Notify approvers 48h before time-bound grants expire.',
                on: false,
              },
            ].map((policy) => (
              <div
                key={policy.label}
                className="flex items-start justify-between gap-4 rounded-lg border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{policy.label}</p>
                  <p className="text-xs text-muted-foreground">{policy.desc}</p>
                </div>
                <Switch defaultChecked={policy.on} />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SoD Rules</CardTitle>
              <CardDescription>
                Conflicting entitlement combinations flagged by the governance
                agent.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entitlement A</TableHead>
                      <TableHead>Entitlement B</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead className="text-end">Enforce</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sodRules.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell className="text-sm">{rule.entitlementA}</TableCell>
                        <TableCell className="text-sm">{rule.entitlementB}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{rule.severity}</Badge>
                        </TableCell>
                        <TableCell className="text-end">
                          <Switch defaultChecked={rule.enforce} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delegated App Owners</CardTitle>
              <CardDescription>
                App owners manage entitlements within defined guardrails.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead className="hidden lg:table-cell">Guardrails</TableHead>
                      <TableHead>Review Cycle</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appOwners.map((row) => (
                      <TableRow key={row.appId}>
                        <TableCell>
                          <Badge variant="secondary">
                            {apps.find((a) => a.id === row.appId)?.name ?? row.appId}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{row.owner}</TableCell>
                        <TableCell className="hidden max-w-52 text-xs text-muted-foreground lg:table-cell">
                          {row.guardrails}
                        </TableCell>
                        <TableCell className="text-xs">{row.review}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button variant="outline" size="sm" className="mt-3">
                Manage app owners
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  )
}
