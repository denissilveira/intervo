'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BriefcaseIcon, BuildingIcon, LayoutDashboardIcon, LogOutIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/',            label: 'Dashboard',  icon: LayoutDashboardIcon },
  { href: '/companies',   label: 'Empresas',   icon: BuildingIcon },
  { href: '/processes',   label: 'Processos',  icon: BriefcaseIcon },
]

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="flex flex-col h-full bg-white border-r">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary/10 p-1.5">
            <BriefcaseIcon className="h-5 w-5 text-primary" />
          </div>
          <span className="font-semibold text-lg">Intervo</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-slate-100 hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 text-muted-foreground"
        >
          <LogOutIcon className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  )
}
