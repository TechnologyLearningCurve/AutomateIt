import type { ReactNode } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type KpiCardProps = {
  title: string
  value: ReactNode
  trend?: string
  trendPositive?: boolean
  icon?: ReactNode
}

export function KpiCard({
  title,
  value,
  trend,
  trendPositive,
  icon,
}: KpiCardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{title}</CardTitle>
        {icon && <div className='text-muted-foreground'>{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className='text-2xl font-bold'>{value}</div>
        {trend && (
          <p
            className={`text-xs text-muted-foreground ${
              trendPositive !== undefined
                ? trendPositive
                  ? 'text-emerald-600'
                  : 'text-red-600'
                : ''
            }`}
          >
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
