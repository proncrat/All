import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { IoChevronDown, IoPeopleOutline } from 'react-icons/io5'
import { useFetchId } from '@/client/hooks/useId'
import { useGetFollowing } from '@/client/hooks/useFollow'

export interface FollowedPerson {
  id: number
  name: string
  username: string | null
  pfp: string | null
}

/** follows rows are joined with profiledata; following_user_id is the followed profile */
export function toFollowedPeople(rows: unknown): FollowedPerson[] {
  if (!Array.isArray(rows)) return []
  return rows.map((r) => ({
    id: Number(r.following_user_id ?? r.id),
    name: r.name,
    username: r.username ?? null,
    pfp: r.pfp,
  }))
}

/** Hook: the profiles the logged-in user follows. */
export function useMyFollowing() {
  const { data: me, loading } = useFetchId()
  const myId = me.userid
  const query = useGetFollowing(myId, !loading && myId != null)
  return {
    people: toFollowedPeople(query.data),
    isPending: loading || (myId != null && query.isPending),
    loggedIn: myId != null,
  }
}

export function FollowingDropdown({ width }: { width: number }) {
  const expanded = width > 60
  const [open, setOpen] = useState(expanded)
  const { people, isPending, loggedIn } = useMyFollowing()

  // Drop down whenever the sidebar gets extended, fold up when it collapses
  useEffect(() => {
    setOpen(expanded)
  }, [expanded])

  if (!loggedIn && !isPending) return null

  // Collapsed sidebar: just an icon that goes to the full page
  if (!expanded) {
    return (
      <NavLink
        to="/following"
        title="Following"
        className="[&.active]:bg-mist-800 p-2 rounded-sm w-full flex items-center"
      >
        <IoPeopleOutline className="shrink-0 size-7.5" />
      </NavLink>
    )
  }

  return (
    <div className="w-full flex flex-col min-h-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-5 p-2 rounded-sm w-full cursor-pointer hover:bg-white/5"
      >
        <IoPeopleOutline className="shrink-0 size-7.5" />
        <p className="text-lg flex-1 text-left">Following</p>
        <IoChevronDown
          className={`shrink-0 size-5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="flex flex-col gap-1 pl-2 mt-1 min-h-0">
          {isPending && <p className="text-sm text-zinc-400 p-2">Loading…</p>}

          {!isPending && people.length === 0 && (
            <p className="text-sm text-zinc-400 p-2">
              You don't follow anyone yet.
            </p>
          )}

          <ul className="flex flex-col gap-1 max-h-72 overflow-y-auto">
            {people.map((p) => (
              <li key={p.id}>
                <NavLink
                  to={`/profile/${p.id}`}
                  className="[&.active]:bg-mist-800 flex items-center gap-3 p-1.5 rounded-sm hover:bg-white/5"
                >
                  <img
                    src={p.pfp ?? '/images/stock.jpg'}
                    alt=""
                    className="size-8 rounded-full object-cover shrink-0"
                  />
                  <span className="truncate">{p.username ?? p.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <Link
            to="/following"
            className="text-sm text-muted-foreground hover:underline p-1.5"
          >
            See all following
          </Link>
        </div>
      )}
    </div>
  )
}
