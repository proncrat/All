import { useEffect, useId, useState, type ReactNode } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { useUpdateStudioItem } from '@/client/hooks/useStudio'
import type { StudioItem, StudioType } from '@/client/apis/studioapi'
import { TYPE_META, itemKey } from './studioMeta'

/** What the second field is called for each type. */
const SECOND_FIELD: Record<StudioType, { label: string; multiline: boolean }> = {
  video: { label: 'Description', multiline: true },
  short: { label: 'Description', multiline: true },
  post: { label: 'Body', multiline: true },
  photo: { label: 'Description', multiline: true },
  song: { label: 'Artist', multiline: false },
  album: { label: 'Description', multiline: true },
}

const inputClass =
  'w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none transition-colors focus:border-zinc-400'

function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer: ReactNode
}) {
  const titleId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <h2 id={titleId} className="font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        <div className="flex justify-end gap-2 border-t border-zinc-800 bg-zinc-950/40 px-5 py-3">
          {footer}
        </div>
      </div>
    </div>
  )
}

const secondaryBtn =
  'rounded-md border border-zinc-700 px-3.5 py-1.5 text-sm hover:bg-white/5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

/* ------------------------------------------------------------------ */

export function EditDialog({
  item,
  onClose,
}: {
  item: StudioItem
  onClose: () => void
}) {
  const update = useUpdateStudioItem()
  const [title, setTitle] = useState(item.title)
  const [description, setDescription] = useState(item.description ?? '')
  const ids = useId()
  const field = SECOND_FIELD[item.type]

  const dirty =
    title.trim() !== item.title.trim() ||
    description.trim() !== (item.description ?? '').trim()
  const valid = title.trim().length > 0

  async function save(e?: React.FormEvent) {
    e?.preventDefault()
    if (!dirty || !valid) return
    try {
      await update.mutateAsync({
        type: item.type,
        id: item.id,
        title: title.trim(),
        description: description.trim(),
      })
      onClose()
    } catch {
      // shown below
    }
  }

  return (
    <Modal
      title={`Edit ${TYPE_META[item.type].label.toLowerCase()}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={secondaryBtn}>
            Cancel
          </button>
          <button
            type="submit"
            form={`${ids}-form`}
            disabled={!dirty || !valid || update.isPending}
            className="rounded-md bg-white px-3.5 py-1.5 text-sm font-medium text-black hover:bg-white/85 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {update.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id={`${ids}-form`} onSubmit={save} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${ids}-title`} className="text-xs font-medium text-zinc-400">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            id={`${ids}-title`}
            autoFocus
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
          <p className="text-right text-[11px] tabular-nums text-zinc-500">
            {title.length}/200
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${ids}-desc`} className="text-xs font-medium text-zinc-400">
            {field.label}
          </label>
          {field.multiline ? (
            <textarea
              id={`${ids}-desc`}
              value={description}
              rows={item.type === 'post' ? 8 : 4}
              onChange={(e) => setDescription(e.target.value)}
              className={`${inputClass} resize-y`}
            />
          ) : (
            <input
              id={`${ids}-desc`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          )}
        </div>

        {update.error && (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {update.error.message}
          </p>
        )}
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */

export function DeleteDialog({
  items,
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  items: StudioItem[]
  pending: boolean
  error?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  const one = items.length === 1
  const hasAlbum = items.some((i) => i.type === 'album')
  const hasOther = items.some((i) => i.type !== 'album')

  return (
    <Modal
      title={one ? 'Delete content' : `Delete ${items.length} items`}
      onClose={pending ? () => {} : onCancel}
      footer={
        <>
          <button type="button" onClick={onCancel} disabled={pending} className={secondaryBtn}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="rounded-md bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {pending ? 'Deleting…' : one ? 'Delete' : `Delete ${items.length}`}
          </button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertTriangle size={18} />
        </div>
        <div className="min-w-0 text-sm">
          <p className="text-zinc-200">
            {one ? (
              <>
                Permanently delete{' '}
                <span className="font-medium">
                  &ldquo;{items[0].title || 'Untitled'}&rdquo;
                </span>
                ?
              </>
            ) : (
              'Permanently delete these items?'
            )}{' '}
            This can&apos;t be undone.
          </p>
          <ul className="mt-2 list-disc space-y-0.5 pl-4 text-zinc-400">
            {hasOther && (
              <li>Its comments, likes and playlist entries are removed too.</li>
            )}
            {hasAlbum && <li>Songs in a deleted album are kept as singles.</li>}
          </ul>

          {!one && (
            <ul className="mt-3 max-h-40 overflow-y-auto rounded-md border border-zinc-800 text-xs">
              {items.map((i) => (
                <li
                  key={itemKey(i)}
                  className="flex justify-between gap-3 border-b border-zinc-800 px-3 py-1.5 last:border-b-0"
                >
                  <span className="truncate">{i.title || 'Untitled'}</span>
                  <span className="shrink-0 text-zinc-500">
                    {TYPE_META[i.type].label}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
