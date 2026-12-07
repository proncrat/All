import { Link, useNavigate, useParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  useAddFollow,
  useDeleteFollow,
  useGetFollowing,
} from '@/client/hooks/useFollow'
import { useFetchId } from '@/client/hooks/useId'
import type { VideoData } from '@/client/models/video'
import { useComments, useVideo } from '../../hooks'
import { useEffect, useRef } from 'react'
import { usePlayer } from '../Main/PlayerContext'
import { useSearchParams } from 'react-router'
import { ReactionBar } from '../Util/Action'
import { CommentSection } from '@/client/components/CommentSection'
import { elementHandlers, useMediaSession } from '../../hooks/useMediaSession'

const compact = (n: number) =>
  new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n)

/** Follow / Unfollow for the uploader; hidden on your own videos. */
function FollowButton({
  authorId,
  videoId,
}: {
  authorId: number
  videoId: string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: me, loading } = useFetchId()
  const myId = me.userid
  const { data: following, isPending } = useGetFollowing(
    myId,
    !loading && myId != null,
  )
  const addFollow = useAddFollow()
  const unFollow = useDeleteFollow()

  if (loading) return null
  if (myId != null && Number(myId) === authorId) return null

  const isFollowing =
    Array.isArray(following) &&
    following.some((f) => Number(f.following_user_id) === authorId)
  const busy = addFollow.isPending || unFollow.isPending
  // the follower count on this page comes from the video query
  const refreshVideo = () =>
    queryClient.invalidateQueries({ queryKey: ['video', videoId] })

  function toggle() {
    if (myId == null) return navigate('/signin')
    const body = { following_user_id: authorId }
    const mutation = isFollowing ? unFollow : addFollow
    mutation.mutate(body, { onSuccess: refreshVideo })
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy || (myId != null && isPending)}
      className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
        isFollowing
          ? 'bg-white/10 text-white hover:bg-white/20'
          : 'bg-white text-black hover:bg-white/85'
      }`}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  )
}

function WatchPage({
  id,
  video,
  startTime,
}: {
  id: string
  video: VideoData
  startTime?: number
}) {
  const { openVideo, closeVideo } = usePlayer()
  const videoRef = useRef<HTMLVideoElement>(null)

  const wasPlaying = useRef(false)
  const lastTime = useRef(startTime ?? 0)

  // OS media controls: title, uploader and thumbnail
  useMediaSession(
    videoRef,
    {
      title: video.name,
      artist: video.username,
      artwork: video.thumbnail_link,
    },
    elementHandlers(videoRef),
  )

  useEffect(() => {
    closeVideo()
    wasPlaying.current = false
    lastTime.current = startTime ?? 0

    return () => {
      if (wasPlaying.current) {
        openVideo({
          id,
          src: video.video_link,
          title: video.name,
          time: lastTime.current,
          thumbnail: video.thumbnail_link,
          author: video.username,
        })
      }
    }
  }, [id])

  return (
    <video
      ref={videoRef}
      src={video.video_link}
      controls
      autoPlay
      className="w-full"
      onLoadedMetadata={(e) => {
        if (startTime && startTime > 0) {
          e.currentTarget.currentTime = startTime
        }
      }}
      onPlay={() => {
        wasPlaying.current = true
      }}
      onPause={(e) => {
        if (e.currentTarget.isConnected) wasPlaying.current = false
      }}
      onEnded={() => {
        wasPlaying.current = false
      }}
      onTimeUpdate={(e) => {
        lastTime.current = e.currentTarget.currentTime
      }}
    />
  )
}

function Video() {
  const { id } = useParams()
  const { data, isPending, isError, error } = useVideo(id)
  // Shares CommentSection's query (same key), so no extra request.
  // Counts replies too.
  const { data: comments } = useComments(id as string, 'video')
  const commentCount = Array.isArray(comments) ? comments.length : null

  const [searchParams] = useSearchParams()

  const timeParam = searchParams.get('time')
  const parsed = timeParam !== null ? Number(timeParam) : NaN
  const startTime = Number.isFinite(parsed) && parsed > 0 ? parsed : undefined

  if (isPending) {
    return <div>Loading...</div>
  }

  if (isError) {
    return <div>Error: {error.message}</div>
  }

  if (data.length == 0) {
    return 'True adam error (No Results)'
  }

  return (
    <div className="max-w-375 m-auto p-4">
      {/* One column so the info row lines up with the video's edges */}
      <div className="w-[80%] max-lg:w-full">
        <div className="overflow-hidden rounded-xl bg-black">
          <WatchPage id={id!} video={data} startTime={startTime} />
        </div>
        <h1 className="mt-4 text-xl font-semibold leading-snug md:text-2xl">
          {data.name}
        </h1>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={'/profile/' + data.author_id}
              className="-ml-2 flex min-w-0 items-center gap-3 rounded-full py-1 pl-2 pr-4 transition-colors hover:bg-white/5"
            >
              <img
                className="aspect-square w-10 shrink-0 rounded-full object-cover"
                alt=""
                src={data.pfp}
              />
              <div className="min-w-0">
                <p className="truncate font-semibold">{data.username}</p>
                <p className="text-xs text-zinc-400">
                  {compact(Number(data.followers) || 0)}{' '}
                  {Number(data.followers) === 1 ? 'follower' : 'followers'}
                </p>
              </div>
            </Link>
            <FollowButton authorId={Number(data.author_id)} videoId={id!} />
          </div>

          <div className="rounded-full bg-white/5 px-2 py-0.5 [&>div]:gap-1">
            <ReactionBar
              type="video"
              id={id}
              onComments={() =>
                document
                  .getElementById('comments')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-white/5 p-3 text-sm">
          <p className="font-semibold">
            {compact(Number(data.views) || 0)}{' '}
            {Number(data.views) === 1 ? 'view' : 'views'}
            <span className="mx-2 text-zinc-500">•</span>
            <time
              dateTime={new Date(data.post_date).toISOString()}
              title={new Date(data.post_date).toLocaleString()}
            >
              {new Date(data.post_date).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </time>
          </p>
          {data.description ? (
            <p className="mt-2 whitespace-pre-line break-words text-white/80">
              {data.description}
            </p>
          ) : (
            <p className="mt-2 text-white/40">No description.</p>
          )}
        </div>

        <section id="comments" className="mt-8 scroll-mt-24">
          <h2 className="mb-4 text-xl">
            {commentCount != null && (
              <span className="tabular-nums">{commentCount} </span>
            )}
            {commentCount === 1 ? 'Comment' : 'Comments'}
          </h2>
          <CommentSection linkType="video" linkId={id} composer="top" />
        </section>
      </div>
    </div>
  )
}

export default Video
