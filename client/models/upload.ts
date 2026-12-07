export type ProgressFn = (percent: number) => void

export interface VideoUploadResult {
  id: number
  video_link: string
  thumbnail_link: string | null
}

export interface SongUploadResult {
  id: number
  url: string
  cover: string | null
}

export interface PostUploadResult {
  id: number
  images: string[]
}
