import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'

import { IoMdSettings } from 'react-icons/io'
import { SiLmstudio } from 'react-icons/si'
import { RxAvatar } from 'react-icons/rx'
import { FiLogOut } from 'react-icons/fi'

import { useSession, signOut } from '@/lib/auth'
import { useFetchId } from '@/client/hooks/useId'

// small footer links, edit routes/labels here
const FOOTER_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/help', label: 'Help Center' },
  { to: '/about', label: 'About' },
]

export function Headerpfp({
  placement = 'header',
  showName = false,
}: {
  /** 'sidebar' opens the menu upward from the bottom of the sidebar */
  placement?: 'header' | 'sidebar'
  /** show name + @username next to the avatar (expanded sidebar) */
  showName?: boolean
} = {}) {
  const inSidebar = placement === 'sidebar'
  const { data: session, isPending } = useSession()
  const location = useLocation()
  // profiles are routed by profiledata id, not the auth user id
  const { data: idData } = useFetchId()
  const profileId = idData.userid

  const [isOpen, setIsOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  // close on click/tap outside, and on Escape
  useEffect(() => {
    if (!isOpen) return

    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    // capture phase so it still fires if something else stops propagation
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  // close when navigating
  useEffect(() => {
    setIsOpen(false)
  }, [location])

  if (isPending) {
    return <div className="size-8 animate-pulse rounded-full bg-zinc-800" />
  }

  const user = session?.user
  const displayName = user?.name || user?.username
  const handle = user?.username

  return (
    <div
      ref={wrapRef}
      className={`relative flex items-center gap-2 ${inSidebar ? 'w-full' : ''}`}
    >
      {/* logged out: login link sits next to the menu button */}
      {!session && (!inSidebar || showName) && (
        <Link
          to="/signin"
          className="rounded-lg border border-zinc-600 px-3 py-1 text-sm transition-colors hover:border-zinc-300 hover:bg-white/5"
        >
          LOGIN
        </Link>
      )}

      <button
        onClick={() => setIsOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={session ? 'Account menu' : 'Menu'}
        className={
          showName
            ? `flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-sm p-1.5 text-left transition-colors hover:bg-white/5 ${
                isOpen ? 'bg-white/10' : ''
              }`
            : `block cursor-pointer rounded-full ring-2 transition-shadow focus-visible:ring-white ${
                isOpen ? 'ring-white/70' : 'ring-transparent hover:ring-white/30'
              }`
        }
      >
        {user ? (
          <img
            alt=""
            className="aspect-square w-8 shrink-0 rounded-full object-cover"
            src={user.image ?? '/images/stock.jpg'}
          />
        ) : (
          <RxAvatar className="size-8 shrink-0" />
        )}
        {showName && user && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {displayName}
            </span>
            {handle && (
              <span className="block truncate text-xs text-zinc-400">
                @{handle}
              </span>
            )}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className={`absolute z-100 w-64 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900/95 shadow-2xl backdrop-blur ${
            inSidebar
              ? 'left-0 bottom-full mb-2 origin-bottom-left'
              : 'right-0 top-full mt-2 origin-top-right'
          }`}
        >
          {user && (
            <div className="flex items-center gap-3 p-4">
              <img
                alt=""
                className="aspect-square w-12 shrink-0 rounded-full object-cover"
                src={user.image ?? '/images/stock.jpg'}
              />
              <div className="min-w-0">
                <p className="truncate font-medium">{displayName}</p>
                {handle &&
                  (profileId != null ? (
                    <Link
                      to={`/profile/${profileId}`}
                      role="menuitem"
                      title="Go to your profile"
                      className="block truncate text-sm text-zinc-400 transition-colors hover:text-white hover:underline focus-visible:text-white focus-visible:underline focus-visible:outline-none"
                    >
                      @{handle}
                    </Link>
                  ) : (
                    <p className="truncate text-sm text-zinc-400">@{handle}</p>
                  ))}
              </div>
            </div>
          )}

          <div className={`p-1.5 ${user ? 'border-t border-zinc-800' : ''}`}>
            {user && (
              <Link
                to="/studio"
                role="menuitem"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
              >
                <SiLmstudio size={18} className="text-zinc-400" />
                Studio
              </Link>
            )}
            <Link
              to="/settings"
              role="menuitem"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
            >
              <IoMdSettings size={18} className="text-zinc-400" />
              Settings
            </Link>
            {user && (
              <button
                role="menuitem"
                onClick={() => signOut()}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-red-500/10 hover:text-red-400 focus-visible:bg-red-500/10 focus-visible:outline-none"
              >
                <FiLogOut size={18} className="text-zinc-400" />
                Log out
              </button>
            )}
          </div>

          <nav
            aria-label="Legal and help"
            className="flex flex-wrap gap-x-3 gap-y-1 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-500"
          >
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="transition-colors hover:text-zinc-300 hover:underline focus-visible:text-zinc-300 focus-visible:underline focus-visible:outline-none"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  )
}
