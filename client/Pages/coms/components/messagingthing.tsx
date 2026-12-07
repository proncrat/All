import { useMessages } from '@/client/hooks'
import { useParams } from 'react-router'
import { Sendbox } from './SENDBOX'
import { ShownMessage } from './messages'
import { FaPhone, FaVideo } from 'react-icons/fa6'
import { Call } from './call'
import { useFetchId } from '@/client/hooks/useId'
import { useNthParent, useActiveCall } from '../../Util/call/Context'
import { useEffect, useRef, useState, useCallback } from 'react'
import { FaChevronDown } from 'react-icons/fa'
import { useMessageSocket } from '@/client/hooks/useMessageSocket'
import { Link } from 'react-router'
import { FaChevronLeft } from 'react-icons/fa6'
import { useChatMembers } from '@/client/hooks/useChat'
import { AddPeopleButton, MemberList } from './ChatMenu'
import { ChatAvatar, chatTitle } from './ChatAvatar'
import type { ReplyTarget } from '@/client/models/chat'

// mirrors a real message: avatar, name + timestamp line, then text (or an image)
function MessageSkeleton({
  lineWidth,
  image = false,
}: {
  lineWidth: string
  image?: boolean
}) {
  return (
    <div className="flex gap-5 animate-pulse">
      <div className="size-14 rounded-full bg-zinc-800 shrink-0" />
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center gap-3">
          <div className="h-4 w-12 rounded bg-zinc-800" />
          <div className="h-3 w-32 rounded bg-zinc-900" />
        </div>
        {image ? (
          <div className="w-[480px] max-w-full aspect-video rounded bg-zinc-900" />
        ) : (
          <div className={`h-4 rounded bg-zinc-800 ${lineWidth}`} />
        )}
      </div>
    </div>
  )
}

const HEADER_BUTTON =
  'p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-zinc-400'

const SKELETONS = [
  { w: 'w-16' },
  { w: 'w-64', image: true },
  { w: 'w-40' },
  { w: 'w-24' },
  { w: 'w-56' },
  { w: 'w-20' },
]

export function Messagebox() {
  const { id } = useParams()

  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null)

  // a reply belongs to one chat; drop it when switching chats
  useEffect(() => {
    setReplyTo(null)
  }, [id])

  const { data, isPending, isError, error, isSuccess } = useMessages(id)

  useMessageSocket(id)

  const { data: leId, loading: leLoading, error: leError } = useFetchId()

  const userid = leId.userid

  const { data: members, isError: notMember } = useChatMembers(id)
  const others = (members ?? []).filter((m) => m.id !== userid)
  const title = members ? chatTitle({ name: null, members: others }) : ''

  const { handleChildAction } = useNthParent()

  // the active call is "this chat's" when the person on the other end is in it
  const activeCall = useActiveCall()
  const inThisCall =
    !!activeCall?.inCall && others.some((m) => m.link_id === activeCall.otherID)

  // group chats (3+ people) get the member column; 1-on-1s don't need it
  const isGroup = (members?.length ?? 0) > 2

  const canCall = !!others[0] && !activeCall?.inCall
  function startCall(video: boolean) {
    const other = others[0]
    if (!other) return
    handleChildAction({ name: other.name, userId: other.link_id, video })
  }

  //CLAUDE BETTER THEN GOGGLE

  // inside your component
  const containerRef = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)
  const [showScrollButton, setShowScrollButton] = useState(false)

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = containerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior })
  }, [])

  const handleScroll = () => {
    const el = containerRef.current
    if (!el) return
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight
    const atBottom = distance < 50
    isAtBottomRef.current = atBottom
    setShowScrollButton(!atBottom)
  }

  // auto-scroll on new messages only if the user was already at the bottom
  useEffect(() => {
    if (isAtBottomRef.current) scrollToBottom('auto')
  }, [data, scrollToBottom])

  // jump to bottom on first mount
  useEffect(() => {
    scrollToBottom('auto')
  }, [scrollToBottom])

  return (
    <div className="flex flex-col h-full relative">
      {inThisCall && <Call members={others} />}
      <div className="h-12 border-b border-zinc-800 flex items-center gap-3 p-2">
        <Link to="/coms" className="md:hidden" aria-label="Back to chats">
          <FaChevronLeft size={'20px'} />
        </Link>

        {members && (
          <div className="flex items-center gap-2 min-w-0">
            <ChatAvatar members={others} size="w-8" />
            <p className="truncate font-medium">{title}</p>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1 shrink-0">
          {/* groups invite from the member column instead (phones still get
              this button, since the column is hidden there) */}
          {id && members && (
            <div className={isGroup ? 'md:hidden' : ''}>
              <AddPeopleButton
                chatId={id}
                members={members}
                myId={userid}
                className={HEADER_BUTTON}
              />
            </div>
          )}
          <button
            onClick={() => startCall(false)}
            disabled={!canCall}
            aria-label="Voice call"
            title="Voice call"
            className={HEADER_BUTTON}
          >
            <FaPhone size={18} />
          </button>
          <button
            onClick={() => startCall(true)}
            disabled={!canCall}
            aria-label="Video call"
            title="Video call"
            className={HEADER_BUTTON}
          >
            <FaVideo size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 h-0 relative">
        <div className="flex flex-col flex-1 min-w-0">
          {notMember && (
            <p className="p-8 text-center text-zinc-400">
              You&apos;re not in this chat.{' '}
              <Link to="/coms" className="text-sky-400 hover:underline">
                Back to chats
              </Link>
            </p>
          )}
          <div className="flex-1 h-0 relative">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className={`h-full p-5 flex flex-col gap-8 scrollbar scrollbar-thin scrollbar-thumb-zinc-600 scrollbar-track-transparent hover:scrollbar-thumb-zinc-400 ${
                isPending ? 'overflow-hidden' : 'overflow-auto'
              }`}
            >
              {isPending &&
                SKELETONS.map((s, i) => (
                  <MessageSkeleton key={i} lineWidth={s.w} />
                ))}

              {isError && <p>Failed to load messages</p>}

              {data?.map((message) => (
                <ShownMessage
                  key={message.id}
                  data={message}
                  userId={userid}
                  onReply={setReplyTo}
                />
              ))}
            </div>

            <button
              onClick={() => scrollToBottom('smooth')}
              aria-label="Scroll to bottom"
              aria-hidden={!showScrollButton}
              tabIndex={showScrollButton ? 0 : -1}
              className={`absolute bottom-4 right-6 p-3 rounded-full bg-zinc-700 text-white shadow-lg hover:bg-zinc-600 cursor-pointer
          transition-all duration-200 ease-out
          ${
            showScrollButton
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
            >
              <FaChevronDown size={16} />
            </button>
          </div>
          <div className="min-h-12">
            <Sendbox replyTo={replyTo} onCancelReply={() => setReplyTo(null)} />
          </div>
        </div>

        {/* member column: always beside a group chat (too wide for phones) */}
        {isGroup && id && members && (
          <aside className="hidden md:block w-64 shrink-0 border-l border-zinc-800">
            <MemberList chatId={id} members={members} myId={userid} />
          </aside>
        )}
      </div>
    </div>
  )
}
