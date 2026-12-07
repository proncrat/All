import { useEffect, useRef, useState } from 'react'
import {
  IoPersonAddOutline,
  IoCloseOutline,
  IoPersonRemoveOutline,
} from 'react-icons/io5'
import { FaCrown } from 'react-icons/fa6'
import { Link } from 'react-router'
import { useGetFollowing } from '@/client/hooks/useFollow'
import { useAddChatMembers, useRemoveChatMember } from '@/client/hooks/useChat'
import type { FollowRow } from '@/client/models/follow'
import type { ChatMember } from '@/client/models/chat'

/** Chat header button that opens the "Add people" panel. */
export function AddPeopleButton({
  chatId,
  members,
  myId,
  className = '',
}: {
  chatId: string
  members: ChatMember[] // everyone in the chat, including you
  myId: number | undefined
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node))
        setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Add people"
        title="Add people"
        aria-expanded={open}
        className={`${className} ${open ? 'bg-white/10 text-white' : ''}`}
      >
        <IoPersonAddOutline size={20} />
      </button>

      {open && (
        <AddPeople
          chatId={chatId}
          members={members}
          myId={myId}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}

type Placement = 'below' | 'above'

function PanelShell({
  title,
  onClose,
  placement = 'below',
  children,
}: {
  title: string
  onClose: () => void
  placement?: Placement
  children: React.ReactNode
}) {
  const position =
    placement === 'above'
      ? 'left-0 bottom-full mb-2 w-full'
      : 'right-0 top-full mt-1 w-72'
  return (
    <div
      className={`absolute ${position} z-30 max-w-[calc(100vw-2rem)] rounded-lg border border-white/10 bg-zinc-900 p-3 shadow-xl shadow-black/50`}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="font-semibold">{title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <IoCloseOutline size={18} />
        </button>
      </div>
      <div className="max-h-72 overflow-auto">{children}</div>
    </div>
  )
}

function Avatar({
  member,
  size = 'w-8',
}: {
  member: { name: string; pfp: string | null }
  size?: string
}) {
  return member.pfp ? (
    <img
      src={member.pfp}
      alt=""
      className={`${size} aspect-square rounded-full object-cover shrink-0`}
    />
  ) : (
    <div
      className={`${size} aspect-square rounded-full bg-zinc-700 flex items-center justify-center text-xs uppercase shrink-0`}
    >
      {member.name?.[0] ?? '?'}
    </div>
  )
}

/**
 * Right-hand "Members — N" column: everyone in the chat, a crown on the
 * creator, remove buttons for the creator, and an invite button at the bottom.
 */
export function MemberList({
  chatId,
  members,
  myId,
}: {
  chatId: string
  members: ChatMember[]
  myId: number | undefined
}) {
  const removeMember = useRemoveChatMember(chatId)
  const iAmCreator = members.some((m) => m.id === myId && m.is_creator)
  const [inviting, setInviting] = useState(false)
  const inviteRef = useRef<HTMLDivElement>(null)

  // close the invite panel on outside click or Escape
  useEffect(() => {
    if (!inviting) return
    const onDown = (e: MouseEvent) => {
      if (inviteRef.current && !inviteRef.current.contains(e.target as Node))
        setInviting(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setInviting(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [inviting])

  // creator first, then alphabetical
  const sorted = [...members].sort(
    (a, b) =>
      Number(!!b.is_creator) - Number(!!a.is_creator) ||
      (a.name ?? '').localeCompare(b.name ?? ''),
  )

  function remove(member: ChatMember) {
    const ok = window.confirm(
      `Remove ${member.name} from the chat? Their messages will stay.`,
    )
    if (ok) removeMember.mutate(member.id)
  }

  return (
    <div className="flex h-full flex-col p-4">
      <p className="mb-2 px-2 text-sm font-semibold text-zinc-400">
        Members — {members.length}
      </p>

      <ul className="flex-1 overflow-auto flex flex-col gap-0.5 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
        {sorted.map((m) => (
          <li
            key={m.id}
            className="group flex items-center rounded-lg hover:bg-white/5"
          >
            <Link
              to={`/profile/${m.id}`}
              className="flex min-w-0 flex-1 items-center gap-3 px-2 py-1.5"
            >
              <Avatar member={m} size="w-10" />
              <span className="truncate text-zinc-400 group-hover:text-white transition-colors">
                {m.name}
              </span>
              {m.id === myId && (
                <span className="shrink-0 text-xs text-zinc-600">you</span>
              )}
              {m.is_creator && (
                <FaCrown
                  className="shrink-0 text-yellow-500"
                  size={14}
                  title="Chat creator"
                />
              )}
            </Link>
            {iAmCreator && m.id !== myId && (
              <button
                type="button"
                onClick={() => remove(m)}
                disabled={removeMember.isPending}
                aria-label={`Remove ${m.name}`}
                title="Remove from chat"
                className="mr-1 shrink-0 rounded-md p-1.5 text-zinc-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50 cursor-pointer transition"
              >
                <IoPersonRemoveOutline size={16} />
              </button>
            )}
          </li>
        ))}
      </ul>

      {removeMember.isError && (
        <p role="alert" className="mt-2 px-2 text-sm text-red-400">
          {removeMember.error.message}
        </p>
      )}

      <div ref={inviteRef} className="relative mt-4">
        <button
          type="button"
          onClick={() => setInviting((v) => !v)}
          aria-expanded={inviting}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2.5 text-zinc-200 hover:bg-zinc-800 transition cursor-pointer"
        >
          <IoPersonAddOutline size={18} />
          Invite to chat
        </button>
        {inviting && (
          <AddPeople
            chatId={chatId}
            members={members}
            myId={myId}
            placement="above"
            onClose={() => setInviting(false)}
          />
        )}
      </div>
    </div>
  )
}

/** Pick people you follow who aren't in the chat yet. */
function AddPeople({
  chatId,
  members,
  myId,
  onClose,
  placement,
}: {
  chatId: string
  members: ChatMember[]
  myId: number | undefined
  onClose: () => void
  placement?: Placement
}) {
  const { data: following, isPending } = useGetFollowing(myId, myId != null)
  const addMembers = useAddChatMembers(chatId)
  const [picked, setPicked] = useState<number[]>([])

  const inChat = new Set(members.map((m) => m.id))
  const candidates: { id: number; name: string; pfp: string | null }[] = (
    (following ?? []) as FollowRow[]
  )
    .map((p: FollowRow) => ({
      // follows rows are joined with profiledata; following_user_id is the profile
      id: Number(p.following_user_id ?? p.id),
      name: p.name,
      pfp: p.pfp,
    }))
    .filter((p) => !inChat.has(p.id))

  const toggle = (id: number) =>
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )

  async function submit() {
    try {
      await addMembers.mutateAsync(picked)
      onClose()
    } catch {
      // shown below via addMembers.error
    }
  }

  return (
    <PanelShell title="Add people" onClose={onClose} placement={placement}>
      {isPending && <p className="text-sm text-zinc-400">Loading…</p>}

      {!isPending && candidates.length === 0 && (
        <p className="text-sm text-zinc-400">
          Everyone you follow is already here. Follow more people to add them.
        </p>
      )}

      <ul className="flex flex-col gap-1">
        {candidates.map((p) => (
          <li key={p.id}>
            <label className="flex items-center gap-3 rounded-md p-1.5 hover:bg-white/5 cursor-pointer">
              <input
                type="checkbox"
                checked={picked.includes(p.id)}
                onChange={() => toggle(p.id)}
                className="accent-white"
              />
              <Avatar member={p} />
              <span className="truncate">{p.name}</span>
            </label>
          </li>
        ))}
      </ul>

      {candidates.length > 0 && (
        <button
          type="button"
          onClick={submit}
          disabled={picked.length === 0 || addMembers.isPending}
          className="mt-3 w-full rounded-md bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {addMembers.isPending
            ? 'Adding…'
            : picked.length
              ? `Add ${picked.length}`
              : 'Add'}
        </button>
      )}

      {addMembers.isError && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {addMembers.error.message}
        </p>
      )}
    </PanelShell>
  )
}
