import { createFileRoute } from '@tanstack/react-router'
import { Provisioning } from '@/features/provisioning'

export const Route = createFileRoute('/_authenticated/provisioning/')({
  component: Provisioning,
})
