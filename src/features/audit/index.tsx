import { useMemo, useState } from 'react'
import { Search, ShieldCheck } from 'lucide-react'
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
import { PageShell } from '@/components/iam/page-shell'
import { auditEvents } from '@/data'

export function AuditLog() {
  const [query, setQuery] = useState('')
  const [actorFilter, setActorFilter] = useState('all')

  const actors = useMemo(
    () => [...new Set(auditEvents.map((e) => e.actor))].sort(),
    []
  )

  const filtered = useMemo(() => {
    return auditEvents
      .filter((e) => {
        const matchesQuery =
          !query ||
          e.actor.toLowerCase().includes(query.toLowerCase()) ||
          e.resource.toLowerCase().includes(query.toLowerCase()) ||
          e.action.toLowerCase().includes(query.toLowerCase())
        const matchesActor =
          actorFilter === 'all' || e.actor === actorFilter
        return matchesQuery && matchesActor
      })
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
  }, [query, actorFilter])

  return (
    <PageShell
      title='Audit Log'
      description='Immutable record of who changed what, when, and why. Read-only by design.'
      actions={
        <Badge variant='outline' className='gap-1'>
          <ShieldCheck className='size-3 text-emerald-600' />
          WORM storage · retention 7y
        </Badge>
      }
    >
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <div className='relative'>
          <Search className='absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            placeholder='Search actor, action, resource...'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className='w-72 ps-8'
          />
        </div>
        <Select value={actorFilter} onValueChange={setActorFilter}>
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Actor' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All actors</SelectItem>
            {actors.map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant='outline'
          onClick={() => {
            setQuery('')
            setActorFilter('all')
          }}
        >
          Reset
        </Button>
      </div>

      <div className='rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden xl:table-cell">Timestamp</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead className="hidden lg:table-cell">Before → After</TableHead>
              <TableHead className="hidden 2xl:table-cell">Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="hidden whitespace-nowrap font-mono text-xs text-muted-foreground xl:table-cell">
                  {new Date(event.timestamp).toLocaleString()}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {event.actor}
                </TableCell>
                <TableCell>
                  <Badge variant='outline' className='font-mono text-xs'>
                    {event.action}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {event.resource}
                </TableCell>
                <TableCell className="hidden max-w-56 text-xs text-muted-foreground lg:table-cell">
                  <span className="line-through opacity-60">{event.before}</span>
                  <span className="mx-1">→</span>
                  <span>{event.after}</span>
                </TableCell>
                <TableCell className="hidden max-w-52 text-xs text-muted-foreground 2xl:table-cell">
                  {event.reason}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Showing {filtered.length} of {auditEvents.length} events. UI changes
        always route through the policy engine and produce audit events.
      </p>
    </PageShell>
  )
}
