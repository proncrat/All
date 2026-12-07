import { useUserData } from '@/client/hooks'
import { Link, useParams } from 'react-router'
import { ProfileComments } from './Comments'
import { Spinner } from '@/client/Pages/Util/SpinnerBox'
import type { ProfileStats } from '@/client/models/profile'


// label + the profile sub-tab each count links to
const STAT_TABS: { key: keyof ProfileStats['counts']; label: string; to: string }[] = [
  { key: 'videos', label: 'Videos', to: 'videos' },
  { key: 'shorts', label: 'Shorts', to: 'videos/shorts' },
  { key: 'posts', label: 'Posts', to: 'Posts' },
  { key: 'photos', label: 'Photos', to: 'Picture' },
  { key: 'songs', label: 'Songs', to: 'Song' },
  { key: 'albums', label: 'Albums', to: 'albums' },
  { key: 'playlists', label: 'Playlists', to: 'playlist' },
]

function ProfileStats({ id }: { id: string | undefined }) {
  const { data } = useUserData(id!, 'stats', !!id) as { data?: ProfileStats }
  if (!data) return null

  const joined = data.joined ? new Date(data.joined) : null

  return (
    <div className="mb-8">
      <h2 className="text-2xl mb-2">Stats</h2>
      {joined && !Number.isNaN(joined.getTime()) && (
        <p className="mb-3 text-neutral-400">
          Joined{' '}
          <time dateTime={joined.toISOString()} className="text-white">
            {joined.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </time>
        </p>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
        {STAT_TABS.map(({ key, label, to }) => (
          <Link
            key={key}
            to={`/profile/${id}/${to}`}
            className="rounded-lg border border-zinc-800 px-3 py-2 hover:bg-white/5 transition-colors"
          >
            <p className="text-xl font-semibold tabular-nums">
              {data.counts[key].toLocaleString()}
            </p>
            <p className="text-sm text-neutral-400">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function About() {
  const { id } = useParams()

  const { data, isPending, isError, error, isSuccess } = useUserData(
    id,
    'description',
  )

  if (isPending) {
    return <Spinner />
  }

  if (isError) {
    return <div>Error: {error.message}</div>
  }

  if (isSuccess) {
    return (
      <div className="px-4 pt-3">
        <h2 className="text-2xl mb-2">Describe</h2>
        {data.description ? (
          <p className="mb-8">{data.description}</p>
        ) : (
          <p className="mb-8">Bro make a description.</p>
        )}

        <ProfileStats id={id} />

        {data.links && (
          <div className="mb-8">
            <h2 className="text-2xl mb-2">Links</h2>
            {data.links.map((item, index) => (
              <div key={index}>
                <Link
                  to={`https://${item.link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.name}
                </Link>
              </div>
            ))}
          </div>
        )}

        <ProfileComments />
      </div>
    )
  }
}
