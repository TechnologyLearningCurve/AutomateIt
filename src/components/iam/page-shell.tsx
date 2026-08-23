import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type PageShellProps = {
  children: ReactNode
  title?: string
  description?: string
  actions?: ReactNode
  fluid?: boolean
}

export function PageShell({
  children,
  title,
  description,
  actions,
  fluid,
}: PageShellProps) {
  return (
    <>
      <Header>
        <Search />
        <ThemeSwitch />
        <ConfigDrawer />
        <ProfileDropdown />
      </Header>
      <Main fluid={fluid}>
        {(title || actions) && (
          <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
            <div>
              {title && (
                <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
              )}
              {description && (
                <p className='mt-0.5 text-sm text-muted-foreground'>
                  {description}
                </p>
              )}
            </div>
            {actions && <div className='flex items-center gap-2'>{actions}</div>}
          </div>
        )}
        {children}
      </Main>
    </>
  )
}
