import { createFileRoute } from '@tanstack/react-router'
import { AccessReviews } from '@/features/reviews'

export const Route = createFileRoute('/_authenticated/access-reviews/')({
  component: AccessReviews,
})
