export type ReactionTarget = 'video' | 'post' | 'photo' | 'song'

export type Vote = 'like' | 'dislike'

export interface ReactionSummary {
  likes: number
  dislikes: number
  saves: number
  reposts: number
  comments: number
  vote: Vote | null
  saved: boolean
  reposted: boolean
}

export interface UserReaction {
  target_type: ReactionTarget
  target_id: number
  created_at: string
}

export interface LibraryItem {
  type: ReactionTarget
  id: number
  title: string | null
  image: string | null
  author: string | null
  author_id: number | null
  text?: string | null
  media?: string | null
  runtime?: string | null
  posted_at?: string | number | null // posts
  author_avatar?: string | null // posts
  reacted_at: string | number
}

export type LibraryKind = Vote | 'save' | 'repost'

export type Library = Record<LibraryKind, LibraryItem[]>
