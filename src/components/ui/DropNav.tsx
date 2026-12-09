'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useSession } from 'next-auth/react'
import { usePortfolioMode } from '@/components/PortfolioMode'
import { ButtonLink, IconButton } from '@/components/sifui/Button'
import { Icon } from '@/components/sifui/Icon'

function isMenuOpen(element: HTMLElement) {
  return typeof element.showPopover === 'function'
    ? element.matches(':popover-open')
    : element.dataset.fallbackOpen === 'true'
}

function hideMenu(element: HTMLElement) {
  if (typeof element.showPopover === 'function' && isMenuOpen(element)) {
    element.hidePopover()
  }
  delete element.dataset.fallbackOpen
}

export function DropNav() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const preview = usePortfolioMode()
  const isNight = useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange)
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-mode'],
      })
      return () => observer.disconnect()
    },
    () => document.documentElement.dataset.mode === 'night',
    () => false,
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const menu = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const [prevPathname, setPrevPathname] = useState(pathname)

  if (prevPathname !== pathname) {
    setPrevPathname(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (menu.current) hideMenu(menu.current)
  }, [pathname])

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 901px)')
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !menu.current || !isMenuOpen(menu.current)) return
      hideMenu(menu.current)
      setMenuOpen(false)
      trigger.current?.focus()
      event.preventDefault()
    }
    const resize = () => {
      if (!wide.matches || !menu.current) return
      const hadFocus = menu.current.contains(document.activeElement)
      hideMenu(menu.current)
      setMenuOpen(false)
      if (hadFocus) {
        header.current?.querySelector<HTMLAnchorElement>('.wc-nav-links a')?.focus()
      }
    }
    const position = () => {
      if (!menu.current || !header.current) return
      const bottom = header.current.getBoundingClientRect().bottom
      menu.current.style.top = `${Math.max(0, bottom)}px`
      if (bottom <= 0 && isMenuOpen(menu.current)) {
        hideMenu(menu.current)
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', close, true)
    wide.addEventListener('change', resize)
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', position, { passive: true })
    return () => {
      document.removeEventListener('keydown', close, true)
      wide.removeEventListener('change', resize)
      window.removeEventListener('scroll', position)
      window.removeEventListener('resize', position)
    }
  }, [])

  function toggleMenu(keyboard: boolean) {
    const navigation = menu.current
    if (!navigation) return
    const open = isMenuOpen(navigation)
    navigation.style.top = `${Math.max(0, header.current?.getBoundingClientRect().bottom ?? 74)}px`
    if (open) hideMenu(navigation)
    else if (typeof navigation.showPopover === 'function') navigation.showPopover()
    else navigation.dataset.fallbackOpen = 'true'
    setMenuOpen(!open)
    if (keyboard && !open) navigation.querySelector<HTMLAnchorElement>('a')?.focus()
    if (open) trigger.current?.focus()
  }

  const toggleTheme = () => {
    const mode = document.documentElement.dataset.mode === 'night' ? 'light' : 'night'
    document.documentElement.dataset.mode = mode
    try {
      localStorage.setItem('willcall:mode', mode)
    } catch {
      // Theme still changes for this visit.
    }
  }

  const links = [
    { href: '/events', label: 'events', active: pathname === '/' || pathname.startsWith('/events') },
    {
      href: '/wallet',
      label: 'my tickets',
      active: pathname.startsWith('/wallet') || pathname.startsWith('/tickets'),
    },
    { href: '/organizers', label: 'for organizers', active: pathname === '/organizers' },
  ]

  return (
    <header className="wc-nav" ref={header}>
      <a className="wc-skip" href="#main-content">skip to content</a>
      <div className="wc-wrap wc-nav-inner">
        <Link href="/" className="wc-wordmark" aria-label="WillCall home">
          <img
            src="/brand/willcall-logo-lockup-ink.svg"
            alt="WillCall"
            width="140"
            height="22"
            className="wc-nav-logo wc-nav-logo--day"
          />
          <img
            src="/brand/willcall-logo-lockup-paper.svg"
            alt="WillCall"
            width="140"
            height="22"
            className="wc-nav-logo wc-nav-logo--night"
          />
        </Link>
        <nav className="wc-nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.active ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="wc-nav-actions">
          <button
            type="button"
            className="sf-button sf-button--icon wc-theme"
            aria-label={isNight ? 'use light theme' : 'use dark theme'}
            onClick={toggleTheme}
          >
            <span className="wc-theme-glyphs" aria-hidden="true">
              <Icon name="moon-01" className="wc-theme-moon" />
              <Icon name="sun" className="wc-theme-sun" />
            </span>
          </button>
          <ButtonLink
            href={preview || session ? '/dashboard' : '/auth'}
            variant="secondary"
            className="wc-nav-workspace"
          >
            {preview || session ? 'dashboard' : 'sign in'}
          </ButtonLink>
          <span className="wc-menu-toggle">
            <IconButton
              ref={trigger}
              label={menuOpen ? 'close menu' : 'open menu'}
              icon={menuOpen ? 'x-close' : 'dots-grid'}
              swap={false}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              popoverTarget="mobile-navigation"
              popoverTargetAction="toggle"
              onClick={(event) => {
                event.preventDefault()
                toggleMenu(event.detail === 0)
              }}
            />
          </span>
        </div>
      </div>
      <nav
        ref={menu}
        id="mobile-navigation"
        popover="auto"
        className="wc-mobile-nav"
        aria-label="Mobile navigation"
        data-wc-motion="menu"
        onToggle={(event) => setMenuOpen((event.nativeEvent as ToggleEvent).newState === 'open')}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={link.active ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
        <Link href={preview || session ? '/dashboard' : '/auth'}>
          {preview || session ? 'dashboard' : 'sign in'}
        </Link>
        <Link href="/scan">check-in</Link>
      </nav>
    </header>
  )
}
