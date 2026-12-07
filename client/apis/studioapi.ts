import request from 'superagent'
import type { StudioData, StudioType } from '@/client/models/studio'
const rootURL = new URL(`/api/v1/studio`, document.baseURI)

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
