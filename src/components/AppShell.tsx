import { DropNav } from '@/components/ui/DropNav'
import { SiteFooter } from '@/components/SiteFooter'
import { cn } from '@/lib/cn'
import { PageMotion } from '@/components/motion/Motion'

type AppShellProps = {
  children: React.ReactNode
  className?: string
  mainClassName?: string
  stickyNav?: boolean
  heroUnderNav?: boolean
  footer?: boolean
}

export function AppShell({ children, className, mainClassName, footer = true }: AppShellProps) {
  return <div className={cn('wc-app', className)}><DropNav /><main id="main-content" className={cn('wc-main', mainClassName)}><PageMotion />{children}</main>{footer && <SiteFooter />}</div>
}
