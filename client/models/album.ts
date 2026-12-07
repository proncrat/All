export interface AlbumSummary {
  id: number
  author_id: number
  author_name: string | null
  title: string
  description: string | null
  cover: string | null
  /** YYYY-MM-DD */
  release_date: string | null
  created_at: string | number
  track_count: number
}

export interface AlbumTrack {
  id: number
  name: string
  url: string
  runtime: string
  author: string
  author_id: number
  album_id: number
  track_number: number | null
  album_title: string
  /** The song's own cover, or the album's when it has none. */
  cover: string | null
}

export interface Album extends AlbumSummary {
  tracks: AlbumTrack[]
  /** Whether the signed-in viewer made this album. */
  is_owner: boolean
}

export interface AlbumInput {
  title?: string
  description?: string
  release_date?: string
  cover?: File | null
  /** Clears the current cover (ignored when a new cover is given). */
  remove_cover?: boolean
}
