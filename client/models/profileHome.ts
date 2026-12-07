/** Tiles returned by GET /api/v1/profile/:id/home */
export type HomeVideoItem = {
  type: 'video'
  id: number
  href: string
  title: string
  thumbnail: string | null
  views: number | null
}
export type HomePostItem = {
  type: 'post'
  id: number
  href: string
  title: string | null
  text: string
  images: string[]
  likes: number | null
}
export type HomePhotoItem = {
  type: 'photo'
  id: number
  href: string
  caption: string | null
  images: string[]
}
export type HomeSongItem = {
  type: 'song'
  id: number
  href: string
  title: string
  artist: string | null
  cover: string | null
  audioUrl: string
  duration: string | null
}
export type HomePlaylistItem = {
  type: 'playlist'
  id: number
  href: string
  title: string
  covers: string[]
  tracks: number
}
export type HomeItem =
  HomeVideoItem | HomePostItem | HomePhotoItem | HomeSongItem | HomePlaylistItem
