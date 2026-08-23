import { createFileRoute } from '@tanstack/react-router'
import { Matrix } from '@/features/matrix'

export const Route = createFileRoute('/_authenticated/role-matrix/')({
  component: Matrix,
})
