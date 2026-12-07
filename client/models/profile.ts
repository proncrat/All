export interface profile {
  id: number
  link_id: null
  name: string
  describe: string
  followers: number
  following: number
  peerid: string
  pfp: string
  description: string
}

export interface videos {
  id: number
  name: string
  description: string
  views: number
  author_id: number
  post_date: Date
  likes: number
  dislikes: number
  shares: number
  video_link: string
  thumbnail_link: string
}

export interface ProfileData {
  id: number
  name: string
  describe: string | null
  description: string | null
  links: string | unknown[] | null
  pfp: string | null
  bg: string | null
  banner: string | null
}

/** GET /api/v1/profile/:id?type=stats */
export interface ProfileStats {
  joined: string | null
  counts: Record<
    'videos' | 'shorts' | 'posts' | 'photos' | 'songs' | 'albums' | 'playlists',
    number
  >
}

/** A link shown on a profile. */
export type LinkItem = { name: string; link: string }

/** The editable profile fields the customize form starts from. */
export interface CustomizeData {
  name: string
  describe: string | null
  description: string | null
  links: string | LinkItem[] | null
  pfp: string | null
  bg: string | null
  banner: string | null
}
