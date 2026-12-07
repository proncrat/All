export type StudioType = 'video' | 'short' | 'post' | 'photo' | 'song' | 'album'

export interface StudioItem {
  type: StudioType
  id: number
  title: string
  /** for songs this is the artist name */
  description: string | null
  thumbnail: string | null
  date: string | number | null
  views: number | null
  likes: number
  dislikes: number
  comments: number
  extra: Record<string, unknown>
}

export interface StudioData {
  profileId: number
  items: StudioItem[]
}
