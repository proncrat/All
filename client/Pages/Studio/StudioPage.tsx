import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import { useSession } from '@/lib/auth'
import { useDeleteStudioItems, useStudio } from '@/client/hooks/useStudio'
import type { StudioItem, StudioType } from '@/client/apis/studioapi'
import { EditDialog, DeleteDialog } from './StudioDialogs'
import { TYPE_META, TYPE_ORDER, itemKey } from './studioMeta'

type SortKey = 'date' | 'title' | 'views' | 'likes' | 'comments'
type Tab = 'all' | StudioType

const PAGE_SIZE = 20

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function toTime(value: StudioItem['date']) {
  if (value == null) return null
  const t = new Date(value).getTime()
  return Number.isNaN(t) ? null : t
}

const dateFmt = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})
const numFmt = new Intl.NumberFormat()
const compactFmt = new Intl.NumberFormat(undefined, { notation: 'compact' })

/** Post bodies can contain <br> etc; show plain text in the table. */
export function plainText(s: string | null) {
  return (s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function hrefFor(item: StudioItem, profileId: number) {
  switch (item.type) {
    case 'video':
      return `/video/${item.id}`
    case 'short':
      return `/shortz/${item.id}`
    case 'post':
      return `/posts/${item.id}`
    case 'photo':
      return `/profile/${profileId}/Picture?photo=${item.id}`
    case 'song':
      return `/profile/${profileId}/Song`
    case 'album':
      return `/album/${item.id}`
  }
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function Kpi({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
    </div>
  )
}

function Thumb({ item }: { item: StudioItem }) {
  const { Icon } = TYPE_META[item.type]
  const wide = item.type === 'video' || item.type === 'post'
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded bg-zinc-800 ${
        wide ? 'aspect-video w-24' : 'aspect-square w-[3.375rem]'
      }`}
    >
      {item.thumbnail ? (
        <img
          src={item.thumbnail}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-zinc-500">
          <Icon size={18} />
        </div>
      )}
    </div>
  )
}

function SortHeader({
  label,
  k,
  sort,
  onSort,
  align = 'left',
}: {
  label: string
  k: SortKey
  sort: { key: SortKey; dir: 'asc' | 'desc' }
  onSort: (k: SortKey) => void
  align?: 'left' | 'right'
}) {
  const active = sort.key === k
  const Arrow = sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={`px-3 py-2.5 font-medium ${align === 'right' ? 'text-right' : 'text-left'}`}
    >
      <button
        type="button"
        onClick={() => onSort(k)}
        className={`inline-flex items-center gap-1 cursor-pointer hover:text-zinc-200 ${
          active ? 'text-zinc-200' : ''
        }`}
      >
        {label}
        <Arrow size={12} className={active ? '' : 'opacity-0'} />
      </button>
    </th>
  )
}

function IconButton({
  label,
  onClick,
  children,
  danger = false,
}: {
  label: string
  onClick: () => void
  children: ReactNode
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`rounded-md p-1.5 text-zinc-400 transition-colors cursor-pointer ${
        danger
          ? 'hover:bg-red-500/10 hover:text-red-400'
          : 'hover:bg-white/10 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function StudioPage() {
  const { data: session, isPending: sessionPending } = useSession()
  const { data, isPending, isError, error } = useStudio(!!session)
  const deleteItems = useDeleteStudioItems()

  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({
    key: 'date',
    dir: 'desc',
  })
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [editing, setEditing] = useState<StudioItem | null>(null)
  const [deleting, setDeleting] = useState<StudioItem[] | null>(null)

  const items = useMemo(() => data?.items ?? [], [data])
  const profileId = data?.profileId ?? 0

  // ---- totals ----
  const totals = useMemo(() => {
    const t = { items: items.length, views: 0, likes: 0, comments: 0 }
    for (const i of items) {
      t.views += i.views ?? 0
      t.likes += i.likes
      t.comments += i.comments
    }
    return t
  }, [items])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length }
    for (const i of items) c[i.type] = (c[i.type] ?? 0) + 1
    return c
  }, [items])

  // ---- filter + sort ----
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = items.filter(
      (i) =>
        (tab === 'all' || i.type === tab) &&
        (!q ||
          i.title.toLowerCase().includes(q) ||
          plainText(i.description).toLowerCase().includes(q)),
    )
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      switch (sort.key) {
        case 'title':
          return a.title.localeCompare(b.title) * dir
        case 'date':
          // undated items always sink to the bottom
          return ((toTime(a.date) ?? -Infinity) - (toTime(b.date) ?? -Infinity)) * dir || b.id - a.id
        default:
          return ((a[sort.key] ?? -1) - (b[sort.key] ?? -1)) * dir
      }
    })
  }, [items, tab, query, sort])

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  // back to page 1 whenever the view changes; drop selections that vanished
  useEffect(() => setPage(0), [tab, query, sort])
  useEffect(() => {
    const alive = new Set(items.map(itemKey))
    setSelected((prev) => new Set([...prev].filter((k) => alive.has(k))))
  }, [items])

  function onSort(key: SortKey) {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'title' ? 'asc' : 'desc' },
    )
  }

  const pageKeys = pageRows.map(itemKey)
  const allOnPage = pageKeys.length > 0 && pageKeys.every((k) => selected.has(k))
  function togglePage() {
    setSelected((prev) => {
      const next = new Set(prev)
      for (const k of pageKeys) (allOnPage ? next.delete(k) : next.add(k))
      return next
    })
  }
  function toggleOne(key: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function confirmDelete() {
    if (!deleting) return
    try {
      await deleteItems.mutateAsync(deleting.map(({ type, id }) => ({ type, id })))
      setDeleting(null)
      setSelected(new Set())
    } catch {
      // shown in the dialog via deleteItems.error
    }
  }

  /* ---------------- states ---------------- */

  if (!sessionPending && !session) {
    return (
      <div className="p-8">
        <Link to="/signin" className="underline">
          Sign in
        </Link>{' '}
        to manage your content.
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Studio
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Content</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage everything you&apos;ve published.
          </p>
        </div>
        <Link
          to="/post"
          className="inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-2 text-sm font-medium text-black transition-colors hover:bg-white/85"
        >
          <Plus size={16} />
          Create
        </Link>
      </div>

      {/* KPIs */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Published items"
          value={isPending ? '—' : numFmt.format(totals.items)}
          sub={
            isPending
              ? undefined
              : TYPE_ORDER.filter((t) => counts[t])
                  .map((t) => `${counts[t]} ${TYPE_META[t].plural.toLowerCase()}`)
                  .join(' · ')
          }
        />
        <Kpi
          label="Total views"
          value={isPending ? '—' : compactFmt.format(totals.views)}
          sub="Videos, shorts and posts"
        />
        <Kpi
          label="Total likes"
          value={isPending ? '—' : compactFmt.format(totals.likes)}
        />
        <Kpi
          label="Total comments"
          value={isPending ? '—' : compactFmt.format(totals.comments)}
        />
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        className="mt-6 flex gap-1 overflow-x-auto border-b border-zinc-800 [scrollbar-width:none]"
      >
        {(['all', ...TYPE_ORDER] as Tab[]).map((t) => {
          const active = tab === t
          return (
            <button
              key={t}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t)}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                active
                  ? 'border-white font-medium text-white'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t === 'all' ? 'All content' : TYPE_META[t].plural}
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] tabular-nums text-zinc-400">
                {counts[t] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <label className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-zinc-800 px-3 text-sm focus-within:border-zinc-600">
          <Search size={15} className="shrink-0 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title or description"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </label>

        {selected.size > 0 && (
          <div className="flex items-center gap-3 rounded-md border border-zinc-800 bg-zinc-900/60 py-1 pl-3 pr-1 text-sm">
            <span className="tabular-nums text-zinc-300">
              {selected.size} selected
            </span>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() =>
                setDeleting(items.filter((i) => selected.has(itemKey(i))))
              }
              className="inline-flex items-center gap-1.5 rounded bg-red-500/15 px-2.5 py-1 text-red-400 hover:bg-red-500/25 cursor-pointer"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-zinc-800">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs text-zinc-400">
            <tr>
              <th scope="col" className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={allOnPage}
                  onChange={togglePage}
                  aria-label="Select all on this page"
                  className="accent-white cursor-pointer"
                />
              </th>
              <SortHeader label="Content" k="title" sort={sort} onSort={onSort} />
              <th scope="col" className="px-3 py-2.5 text-left font-medium">
                Type
              </th>
              <SortHeader label="Date" k="date" sort={sort} onSort={onSort} />
              <SortHeader label="Views" k="views" sort={sort} onSort={onSort} align="right" />
              <SortHeader label="Likes" k="likes" sort={sort} onSort={onSort} align="right" />
              <SortHeader label="Comments" k="comments" sort={sort} onSort={onSort} align="right" />
              <th scope="col" className="px-3 py-2.5 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {isPending &&
              Array.from({ length: 6 }, (_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-3 py-3" />
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <div className="aspect-video w-24 rounded bg-zinc-800" />
                      <div className="h-3.5 w-48 rounded bg-zinc-800" />
                    </div>
                  </td>
                  {Array.from({ length: 6 }, (_, j) => (
                    <td key={j} className="px-3 py-3">
                      <div className="h-3 w-12 rounded bg-zinc-900" />
                    </td>
                  ))}
                </tr>
              ))}

            {isError && (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-red-400">
                  Couldn&apos;t load your content: {(error as Error).message}
                </td>
              </tr>
            )}

            {!isPending && !isError && pageRows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-14 text-center text-zinc-400">
                  {items.length === 0 ? (
                    <>
                      You haven&apos;t published anything yet.{' '}
                      <Link to="/post" className="text-white underline">
                        Create something
                      </Link>
                    </>
                  ) : (
                    'No content matches these filters.'
                  )}
                </td>
              </tr>
            )}

            {pageRows.map((item) => {
              const key = itemKey(item)
              const isSelected = selected.has(key)
              const { label, Icon } = TYPE_META[item.type]
              const time = toTime(item.date)
              const desc = plainText(item.description)
              const href = hrefFor(item, profileId)
              return (
                <tr
                  key={key}
                  className={`group transition-colors ${
                    isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <td className="px-3 py-2.5 align-middle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleOne(key)}
                      aria-label={`Select ${item.title || 'untitled'}`}
                      className="accent-white cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <Thumb item={item} />
                      <div className="min-w-0 max-w-md">
                        <Link
                          to={href}
                          className="block truncate font-medium hover:underline"
                        >
                          {item.title || 'Untitled'}
                        </Link>
                        <p className="truncate text-xs text-zinc-500">
                          {item.type === 'song'
                            ? [desc, item.extra.runtime].filter(Boolean).join(' · ') || '—'
                            : item.type === 'album'
                              ? `${item.extra.tracks ?? 0} tracks${desc ? ` · ${desc}` : ''}`
                              : desc || 'No description'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded border border-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">
                      <Icon size={12} />
                      {label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-zinc-400 tabular-nums">
                    {time == null ? '—' : dateFmt.format(time)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">
                    {item.views == null ? (
                      <span className="text-zinc-600">—</span>
                    ) : (
                      numFmt.format(item.views)
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">
                    {item.type === 'album' ? (
                      <span className="text-zinc-600">—</span>
                    ) : (
                      numFmt.format(item.likes)
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">
                    {item.type === 'album' ? (
                      <span className="text-zinc-600">—</span>
                    ) : (
                      numFmt.format(item.comments)
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end gap-0.5">
                      <Link
                        to={href}
                        title="View"
                        aria-label="View"
                        className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <ExternalLink size={16} />
                      </Link>
                      <IconButton label="Edit" onClick={() => setEditing(item)}>
                        <Pencil size={16} />
                      </IconButton>
                      <IconButton
                        label="Delete"
                        danger
                        onClick={() => setDeleting([item])}
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Footer / pagination */}
      {!isPending && rows.length > 0 && (
        <div className="flex items-center justify-between gap-3 py-3 text-sm text-zinc-400">
          <p className="tabular-nums">
            {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, rows.length)} of{' '}
            {rows.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 0}
              aria-label="Previous page"
              className="rounded-md border border-zinc-800 p-1.5 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 tabular-nums">
              Page {page + 1} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={page + 1 >= pageCount}
              aria-label="Next page"
              className="rounded-md border border-zinc-800 p-1.5 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Small legend so the dashes aren't a mystery */}
      {!isPending && rows.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1">
            <Eye size={12} /> Views are tracked for videos, shorts and posts
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsUp size={12} />
            <MessageSquare size={12} /> Albums don&apos;t have likes or comments
          </span>
        </p>
      )}

      {editing && <EditDialog item={editing} onClose={() => setEditing(null)} />}

      {deleting && (
        <DeleteDialog
          items={deleting}
          pending={deleteItems.isPending}
          error={deleteItems.error?.message}
          onCancel={() => {
            setDeleting(null)
            deleteItems.reset()
          }}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}
