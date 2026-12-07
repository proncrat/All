/** A track the music player can play. */
export type Song = {
  id: string | number
  title: string
  artist: string
  src: string
  cover?: string
}

/** A video that was playing when the user left its watch page */
export type VideoItem = {
  id: string | number
  src: string
  title: string
  time: number // seconds to resume from
  thumbnail?: string | null
  author?: string
}
