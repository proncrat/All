import { Link } from 'react-router'
import {
  IoEllipsisVerticalOutline,
  IoTrashOutline,
  IoPencilOutline,
  IoArrowUndoOutline,
} from 'react-icons/io5'
import { useState, useRef, useEffect } from 'react'
import { useDeleteMessage, useEditMessage } from '@/client/hooks/usemessages'

/** What the send box needs to know about the message being replied to. */
export interface ReplyTarget {
  id: number
  name: string
  text: string
  type: string
}

/** Short one-line preview of a message's content. */
export function replyPreview(type: string | null, text: string | null) {
  if (type === 'img') return 'Image'
  return text ?? ''
}

/** Scroll to a message in the list and flash it. */
function jumpToMessage(id: number) {
  const el = document.getElementById(`msg-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el.classList.add('bg-white/10')
  setTimeout(() => el.classList.remove('bg-white/10'), 1200)
}

/** The quoted line above a reply. */
function ReplyQuote({ message }: { message: any }) {
  const deleted = message.reply_name == null && message.reply_text == null

  return (
    <button
      type="button"
      disabled={deleted}
      onClick={() => jumpToMessage(message.reply_to)}
      className="mb-1 flex max-w-full items-center gap-1.5 text-left text-xs text-zinc-400 enabled:cursor-pointer enabled:hover:text-zinc-200"
    >
      <IoArrowUndoOutline className="shrink-0 -scale-x-100" size={14} />
      {deleted ? (
        <span className="italic">Original message was deleted</span>
      ) : (
        <>
          <span className="shrink-0 font-medium text-zinc-300">
            {message.reply_name}
          </span>
          <span className="truncate">
            {replyPreview(message.reply_type, message.reply_text)}
          </span>
        </>
      )}
    </button>
  )
}

export function ShownMessage({
  data,
  userId,
  onReply,
}: {
  data: any
  userId: number | undefined
  onReply?: (target: ReplyTarget) => void
}) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const message = data
  const deleteMessage = useDeleteMessage()
  const editMessage = useEditMessage()

  // Close menu on outside click or Escape
  useEffect(() => {
    if (!open) return

    function onPointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Focus the input and put the cursor at the end when editing starts
  useEffect(() => {
    if (editing && inputRef.current) {
      const el = inputRef.current
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    }
  }, [editing])

  async function handleDelete() {
    setOpen(false)
    await deleteMessage.mutateAsync({ id: message.id })
  }

  function startEdit() {
    setOpen(false)
    setDraft(message.text)
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setDraft('')
  }

  async function saveEdit() {
    const text = draft.trim()
    // Nothing to save: empty or unchanged
    if (!text || text === message.text) {
      cancelEdit()
      return
    }
    setEditing(false)
    await editMessage.mutateAsync({ id: message.id, text })
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      saveEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  const isOwner = userId == message.senderid && !message.pending
  const canEdit = message.type == 'text'

  // "Jean added Goth" / "Jean left the chat"
  if (message.type == 'system') {
    return (
      <p className="text-center text-xs text-zinc-500">
        {message.text} · {new Date(message.date).toLocaleString()}
      </p>
    )
  }

  const canReply = !!onReply && !message.pending

  function reply() {
    onReply?.({
      id: message.id,
      name: message.name,
      text: message.text,
      type: message.type,
    })
  }

  return (
    <div
      id={`msg-${message.id}`}
      className={`group flex justify-between gap-4 rounded-md px-2 py-1 transition-colors duration-500 hover:bg-white/[0.03] ${
        message.pending ? 'opacity-50' : ''
      }`}
    >
      <div className="flex gap-4 flex-1 min-w-0">
        <img
          className="rounded-full w-12 aspect-square h-12 shrink-0"
          alt={`${message.name}'s profile picture`}
          src={message.pfp}
        />
        <div className="flex-1 min-w-0">
          {message.reply_to != null && <ReplyQuote message={message} />}
          <div className="flex gap-4 items-center">
            <Link to={'/profile/' + message.senderid}>
              <p className="hover:underline">{message.name}</p>
            </Link>
            <p className="text-xs text-zinc-400">
              {new Date(message.date).toLocaleString()}
            </p>
            {message.edited == 1 && (
              <p className="text-xs text-zinc-400">Edited</p>
            )}
          </div>

          {message.type == 'text' &&
            (editing ? (
              <div className="mt-1">
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onInputKeyDown}
                  className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-white/30 transition"
                />
                <p className="mt-1.5 text-xs text-zinc-400">
                  escape to{' '}
                  <button
                    onClick={cancelEdit}
                    className="text-sky-400 hover:underline cursor-pointer"
                  >
                    cancel
                  </button>{' '}
                  • enter to{' '}
                  <button
                    onClick={saveEdit}
                    className="text-sky-400 hover:underline cursor-pointer"
                  >
                    save
                  </button>
                </p>
              </div>
            ) : (
              <p>{message.text}</p>
            ))}

          {message.type == 'img' && (
            <img
              className="max-w-200 w-full rounded-md"
              alt="Sent image"
              src={message.text}
            />
          )}
        </div>
      </div>

      {!editing && (canReply || isOwner) && (
        <div className="flex h-min items-start gap-0.5">
          {canReply && (
            <button
              onClick={reply}
              aria-label="Reply"
              title="Reply"
              className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              <IoArrowUndoOutline size={18} />
            </button>
          )}

          {isOwner && (
            <div ref={menuRef} className="relative h-min">
              <button
                onClick={() => setOpen((v) => !v)}
                aria-label="Message options"
                aria-haspopup="menu"
                aria-expanded={open}
                className={`p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer
                  ${open ? 'opacity-100 bg-white/10 text-white' : 'opacity-0 group-hover:opacity-100 focus:opacity-100'}`}
              >
                <IoEllipsisVerticalOutline size={18} />
              </button>

              {open && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1 z-20 w-36 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 p-1 shadow-xl shadow-black/50"
                >
                  {canEdit && (
                    <button
                      role="menuitem"
                      onClick={startEdit}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-200 hover:bg-white/10 transition cursor-pointer"
                    >
                      <IoPencilOutline size={16} />
                      Edit
                    </button>
                  )}
                  <button
                    role="menuitem"
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                  >
                    <IoTrashOutline size={16} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
