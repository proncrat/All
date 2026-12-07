import { Link, useSearchParams } from 'react-router'
import { useProfileAll } from '../../hooks'
import { profile } from '@/client/models/profile'
import { useMemo, useState } from 'react'
import SecondaryHeader, { type ContentTab } from '../Util/SecondaryHeader'

function Search() {
  const [searchoption, setsearchoption] = useState<ContentTab>('Everything')

  const { data, isPending, isError, isSuccess } = useProfileAll()
  const [searchParams] = useSearchParams()
  const q = (searchParams.get('q') ?? '').trim().toLowerCase()

  const visibleProfiles = useMemo(() => {
    if (!data) return []
    if (!q) return data
    return data.filter((p: profile) => p.name?.toLowerCase().includes(q))
  }, [data, q])

  return (
    <div className="h-full">
      <SecondaryHeader active={searchoption} onChange={setsearchoption} />
      <div className="max-w-7xl m-auto p-4">
        <div className="min-w-0">
          {isPending && <div>Loading...</div>}
          {isError && <div>Something went wrong</div>}
          {isSuccess && visibleProfiles.length === 0 && (
            <div className="text-neutral-400">No profiles match.</div>
          )}

          {isSuccess &&
            visibleProfiles.map((profile: profile) => (
              <Link
                key={profile.id}
                className="mb-4 group flex border border-zinc-800 rounded-xl p-2 shadow-[0px_0px_8px_0px_#ffffff17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:bg-position-[100%_30%] hover:bg-position-[100%_50%] bg-linear-to-br [&.active]:bg-position-[100%_70%] from-black from-60% to-slate-600 bg-size-[200%_200%] bg-position-[100%_0%] transition-all"
                to={`/profile/${profile.id}`}
              >
                <div className="flex gap-6">
                  <img
                    className="rounded-xl aspect-square w-30"
                    alt="A THUMBNAIL"
                    src={profile.pfp}
                  />
                  <div className="mt-2">
                    <p className="truncate text-base font-semibold text-white">
                      {profile.name}
                    </p>
                    <div className="flex gap-3">
                      <p className="truncate text-sm text-neutral-400">
                        @{profile.id}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {profile.followers} follower
                      </p>
                      <p className="text-sm text-neutral-500">
                        {profile.following} following
                      </p>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-neutral-300">
                      {profile.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </div>
  )
}

export default Search
