import { ReactNode } from 'react'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { MobileNav } from './mobile-nav'
import type { UserRole } from '@/types'

interface AppShellProps {
  role: UserRole
  children: ReactNode
}

export function AppShell({ role, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Desktop Sidebar */}
      <Sidebar role={role} />

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8 lg:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav role={role} />
    </div>
  )
}
