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
  author: string
}

/** What the watch player needs from a video (GET /api/v1/video/:id). */
export interface VideoData {
  video_link: string
  name: string
  thumbnail_link?: string | null
  username?: string
}
