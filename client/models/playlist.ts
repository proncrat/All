import type { LibraryItem, ReactionTarget } from './reaction'

export type PlaylistTarget = ReactionTarget

export interface PlaylistSummary {
  id: number
  owner_id: number
  owner_name: string | null
  title: string
  description: string | null
  type: PlaylistTarget
  is_private: boolean
  created_at: string | number
  updated_at: string | number
  count: number
  covers: string[]
  excerpt: string | null
}

export type PlaylistItem = Omit<LibraryItem, 'reacted_at'> & {
  added_at: string | number
}

export interface Playlist extends PlaylistSummary {
  items: PlaylistItem[]
  /** Whether the signed-in viewer owns this playlist. */
  is_owner: boolean
}

export interface NewPlaylist {
  title: string
  type: PlaylistTarget
  description?: string | null
  is_private?: boolean
}

export type PlaylistChanges = Partial<
  Pick<Playlist, 'title' | 'description' | 'is_private'>
>
