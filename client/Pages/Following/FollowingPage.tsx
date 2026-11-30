import { Link } from 'react-router'
import { useMyFollowing } from '../Main/FollowingDropdown'

export function FollowingPage() {
  const { people, isPending, loggedIn } = useMyFollowing()

  if (isPending) return <p className="p-8">Loading…</p>

  if (!loggedIn) {
    return (
      <p className="p-8">
        <Link to="/signin" className="underline">
          Sign in
        </Link>{' '}
        to see who you follow.
      </p>
    )
  }

  return (
    <div className="px-8 pt-5 pb-8">
      <h1 className="mb-4 text-2xl">
        Following{' '}
        <span className="text-muted-foreground text-lg">({people.length})</span>
      </h1>

      {people.length === 0 ? (
        <p className="text-muted-foreground">You don't follow anyone yet.</p>
      ) : (
        <ul className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
          {people.map((p) => (
            <li key={p.id}>
              <Link
                to={`/profile/${p.id}`}
                className="flex flex-col items-center gap-3 rounded-lg border border-zinc-800 p-4 hover:bg-white/5 transition-colors"
              >
                <img
                  src={p.pfp ?? '/images/stock.jpg'}
                  alt=""
                  className="size-20 rounded-full object-cover"
                />
                <span className="truncate max-w-full">{p.username ?? p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
