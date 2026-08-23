import { useMemo, useState } from 'react'
import { Cable, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { PageShell } from '@/components/iam/page-shell'
import { StatusBadge } from '@/components/iam/status-badge'
import { connectors, getApp } from '@/data'

export function Connectors() {
  const [healthFilter, setHealthFilter] = useState('all')
  const [syncing, setSyncing] = useState<string | null>(null)

  const types = useMemo(
    () => [...new Set(connectors.map((c) => c.type))],
    []
  )

  const filtered = connectors.filter(
    (c) => healthFilter === 'all' || c.health === healthFilter
  )

  const sync = (id: string) => {
    setSyncing(id)
    setTimeout(() => {
      setSyncing(null)
      toast.success('Provisioning run completed')
    }, 1200)
  }

  return (
    <PageShell
      title='Connectors'
      description='SCIM, SAML, API, and playbook connectors used to provision downstream applications.'
      actions={
        <Badge variant='outline' className="gap-1">
          <Cable className="size-3" />
          {connectors.filter((c) => c.status === 'active').length} active
        </Badge>
      }
    >
      <div className="mb-4">
        <Select value={healthFilter} onValueChange={setHealthFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Health" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All connectors</SelectItem>
            <SelectItem value="healthy">Healthy</SelectItem>
            <SelectItem value="degraded">Degraded</SelectItem>
            <SelectItem value="down">Down</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Application</TableHead>
              <TableHead>Connector</TableHead>
              <TableHead>Health</TableHead>
              <TableHead className="hidden lg:table-cell">Last Sync</TableHead>
              <TableHead>Success Rate</TableHead>
              <TableHead className="hidden xl:table-cell">Retries</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-end">Manual Sync</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((connector) => {
              const app = getApp(connector.appId)
              return (
                <TableRow key={connector.id}>
                  <TableCell>
                    <p className="font-medium">{app?.name ?? connector.appId}</p>
                    <p className="text-xs text-muted-foreground">
                      {app?.category}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{connector.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={connector.health} />
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                    {new Date(connector.lastSync).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        connector.successRate < 95 ? 'text-amber-600' : ''
                      }
                    >
                      {connector.successRate}%
                    </span>
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    {connector.retryCount}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={connector.status} />
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => sync(connector.id)}
                      disabled={syncing === connector.id}
                    >
                      <RefreshCw
                        className={`size-4 ${
                          syncing === connector.id ? 'animate-spin' : ''
                        }`}
                      />
                      <span className="sr-only">Sync {connector.id}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        {types.join(' · ')} connectors with exponential backoff retry and
        dead-letter queues.
      </p>
    </PageShell>
  )
}
