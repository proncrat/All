export interface PhotoRow {
  id: string | number
  user_id: string
  created_at: string
  // ...your other columns
}

export interface PhotosPage {
  items: PhotoRow[]
  nextCursor: string | null
}

export interface GetPhotosParams {
  user_id: string
  limit?: number
  cursor?: string | null
  finger?: string
}

/** A photo as the grid and lightbox show it. */
export type Photo = {
  id: string | number
  url: string
  thumburl: string
  describe?: string
  // who posted it
  handle?: string
  avatar?: string
  date?: string
  // optional reaction data from your API
  likes?: number
  dislikes?: number
  vote?: 'like' | 'dislike' | null
  reposts?: number
  saves?: number
  reposted?: boolean
  saved?: boolean
}
