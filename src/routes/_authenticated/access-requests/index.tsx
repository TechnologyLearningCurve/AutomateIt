import { createFileRoute } from '@tanstack/react-router'
import { AccessRequests } from '@/features/requests'

export const Route = createFileRoute('/_authenticated/access-requests/')({
  component: AccessRequests,
})
