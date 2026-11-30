import { LuMessagesSquare } from 'react-icons/lu'
import { Link, NavLink, useNavigate } from 'react-router'
import { Miniplayer } from './Miniplayer'
import {
  IoAlbumsOutline,
  IoAddCircleOutline,
  IoMusicalNotesOutline,
  IoHomeOutline,
  IoSearch,
} from 'react-icons/io5'
import { RxHamburgerMenu } from 'react-icons/rx'
import { useEffect, useState } from 'react'
import { FollowingDropdown } from './FollowingDropdown'
import { Headerpfp } from './components/headerpfp'
import { useHeaderLayout } from '../Util/HeaderLayoutContext'

const links = [
  { to: '/coms', label: 'Comunication', Icon: LuMessagesSquare },
  { to: '/library', label: 'Library', Icon: IoAlbumsOutline },
  { to: '/post', label: 'Post', Icon: IoAddCircleOutline },
  //{ to: '/Info', label: 'Information', Icon: IoInformationCircleOutline },
]

const itemClass =
  'flex items-center gap-5 p-2 rounded-sm w-full overflow-hidden whitespace-nowrap cursor-pointer hover:bg-white/5'

/** Desktop-only top of the sidebar used by the "sidebar" header layout:
 *  menu toggle + logo, Home, and a Search button that opens a search input. */
function SidebarTop({
  expanded,
  onToggle,
  onExpand,
}: {
  expanded: boolean
  onToggle: () => void
  onExpand: () => void
}) {
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')

  // folding the sidebar also folds the search away
  useEffect(() => {
    if (!expanded) setSearchOpen(false)
  }, [expanded])

  function openSearch() {
    if (!expanded) {
      onExpand()
      setSearchOpen(true)
    } else {
      setSearchOpen((o) => !o)
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <div className="hidden md:flex flex-col gap-1 p-2 border-b border-zinc-800">
      <div className="flex items-center gap-5 p-2 overflow-hidden whitespace-nowrap">
        <button
          type="button"
          onClick={onToggle}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className="cursor-pointer shrink-0"
        >
          <RxHamburgerMenu className="size-7.5" />
        </button>
        <Link to="/" className="text-lg">
          BEANVID
        </Link>
      </div>

      <NavLink to="/" end className={`${itemClass} [&.active]:bg-mist-800`}>
        <IoHomeOutline className="shrink-0 size-7.5" />
        <p className="text-lg">Home</p>
      </NavLink>

      <button
        type="button"
        onClick={openSearch}
        aria-expanded={searchOpen}
        className={`${itemClass} ${searchOpen ? 'bg-mist-800' : ''}`}
      >
        <IoSearch className="shrink-0 size-7.5" />
        <p className="text-lg">Search</p>
      </button>

      {searchOpen && expanded && (
        <form onSubmit={submit} className="flex gap-2 px-2 pb-1">
          <input
            autoFocus
            type="text"
            name="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
            placeholder="Search..."
            spellCheck="false"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            aria-label="Search"
            className="shrink-0 rounded-md border border-input px-2 cursor-pointer hover:bg-white/5"
          >
            <IoSearch />
          </button>
        </form>
      )}
    </div>
  )
}

export function SideBar({
  width,
  onToggle,
  onExpand,
}: {
  width: number
  onToggle: () => void
  onExpand: () => void
}) {
  const [playerOpen, setPlayerOpen] = useState(false)
  const { layout } = useHeaderLayout()
  const sidebarLayout = layout === 'sidebar'
  const expanded = width > 60

  return (
    <div
      className={`
        backdrop-blur-md bg-sidebar fixed z-50 transition-all
        bottom-0 left-0 right-0 w-full h-auto border-t border-zinc-800
        pb-[env(safe-area-inset-bottom)]
        md:pb-0 md:bottom-auto md:right-auto md:h-screen md:border-t-0 md:border-r
        md:w-[var(--sidebar-width)] md:flex md:flex-col
        ${sidebarLayout ? 'md:top-0' : 'md:top-[49px]'}
      `}
      style={{ '--sidebar-width': `${width}px` } as React.CSSProperties}
    >
      {sidebarLayout && (
        <SidebarTop
          expanded={expanded}
          onToggle={onToggle}
          onExpand={onExpand}
        />
      )}

      {/* Miniplayer panel:
          phone  -> floats above the bar, toggled by the button
          desktop -> normal block at the top of the sidebar, always visible.
          It's hidden with CSS (not unmounted) so music keeps playing when closed. */}
      <div
        className={`
          ${playerOpen ? 'block' : 'hidden'}
          absolute bottom-full left-0 right-0 p-2 bg-zinc-950/90 border-t border-zinc-800
          md:block md:static md:p-2 md:pb-0 md:bg-transparent md:border-t-0
        `}
      >
        <Miniplayer width={width} />
      </div>

      {/* Phone: a compact h-14 bar (App.tsx reserves the same height below the page) */}
      <div className="flex flex-row md:flex-col items-center md:items-baseline justify-around md:justify-center h-14 md:h-auto md:min-h-0 px-2 md:p-2 gap-3 overflow-auto">
        {links.map(({ to, label, Icon }, i) => (
          <NavLink
            key={i}
            to={to}
            className="[&.active]:bg-mist-800 px-3 py-1 md:p-2 rounded-sm md:w-full overflow-hidden"
          >
            <div className="flex flex-col md:flex-row items-center gap-0.5 md:gap-5">
              <Icon className="shrink-0 size-5.5 md:size-7.5" />
              <p className="text-[10px] md:text-lg">{label}</p>
            </div>
          </NavLink>
        ))}

        {/* Desktop-only: people you follow */}
        <div className="hidden md:block w-full border-t border-zinc-800 pt-2">
          <FollowingDropdown width={width} />
        </div>

        {/* Phone-only toggle button */}
        <button
          type="button"
          onClick={() => setPlayerOpen((o) => !o)}
          aria-expanded={playerOpen}
          aria-label="Toggle music player"
          className={`md:hidden px-3 py-1 rounded-sm overflow-hidden ${
            playerOpen ? 'bg-mist-800' : ''
          }`}
        >
          <div className="flex flex-col items-center gap-0.5">
            <IoMusicalNotesOutline className="shrink-0" size={22} />
            <p className="text-[10px]">Player</p>
          </div>
        </button>
      </div>

      {/* Sidebar layout: account sits at the bottom of the sidebar */}
      {sidebarLayout && (
        <div className="hidden md:flex mt-auto shrink-0 border-t border-zinc-800 p-2 pl-3">
          <Headerpfp placement="sidebar" showName={expanded} />
        </div>
      )}
    </div>
  )
}
