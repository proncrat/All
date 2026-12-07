/** A song from a profile's song list (useUserData(id, 'songs')). */
export interface UserSong {
  id: number
  name: string
  runtime: string
  cover: string | null
  album_id: number | null
  album_title: string | null
}
