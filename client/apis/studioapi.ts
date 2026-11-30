import request from 'superagent'
const rootURL = new URL(`/api/v1/studio`, document.baseURI)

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

/** Pulls the server's { message } out of a failed request. */
function errorMessage(err: unknown, fallback: string) {
  const msg = (err as { response?: { body?: { message?: string } } }).response
    ?.body?.message
  return new Error(msg || fallback)
}

export async function getStudio() {
  const res = await request.get(`${rootURL}`)
  return res.body as StudioData
}

export async function updateStudioItem(
  type: StudioType,
  id: number,
  changes: { title?: string; description?: string },
) {
  try {
    await request.patch(`${rootURL}/${type}/${id}`).send(changes)
  } catch (err) {
    throw errorMessage(err, 'Could not save changes')
  }
}

export async function deleteStudioItem(type: StudioType, id: number) {
  try {
    await request.delete(`${rootURL}/${type}/${id}`)
  } catch (err) {
    throw errorMessage(err, 'Could not delete')
  }
}
