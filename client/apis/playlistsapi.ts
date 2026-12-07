import request from 'superagent'
import type {
  NewPlaylist,
  Playlist,
  PlaylistChanges,
  PlaylistSummary,
  PlaylistTarget,
} from '@/client/models/playlist'

const rootURL = new URL(`/api/v1/playlists`, document.baseURI)

export async function getMyPlaylists(
  type?: PlaylistTarget,
): Promise<PlaylistSummary[]> {
  const res = await request
    .get(`${rootURL}/me`)
    .query(type ? { type } : {})
    .withCredentials()
  return res.body
}

export async function getUserPlaylists(
  profileId: string | number,
): Promise<PlaylistSummary[]> {
  const res = await request
    .get(`${rootURL}/user/${encodeURIComponent(profileId)}`)
    .withCredentials()
  return res.body
}

export async function getPlaylist(id: string | number): Promise<Playlist> {
  const res = await request
    .get(`${rootURL}/${encodeURIComponent(id)}`)
    .withCredentials()
  return res.body
}

export async function getPlaylistsContaining(
  type: PlaylistTarget,
  targetId: string | number,
): Promise<number[]> {
  const res = await request
    .get(`${rootURL}/containing/${type}/${encodeURIComponent(targetId)}`)
    .withCredentials()
  return res.body
}

export async function createPlaylist(data: NewPlaylist): Promise<Playlist> {
  const res = await request.post(`${rootURL}`).withCredentials().send(data)
  return res.body
}

export async function updatePlaylist(
  id: number,
  changes: PlaylistChanges,
): Promise<Playlist> {
  const res = await request
    .put(`${rootURL}/${id}`)
    .withCredentials()
    .send(changes)
  return res.body
}

export async function deletePlaylist(id: number): Promise<void> {
  await request.delete(`${rootURL}/${id}`).withCredentials()
}

export async function addToPlaylist(
  id: number,
  targetId: string | number,
): Promise<Playlist> {
  const res = await request
    .post(`${rootURL}/${id}/items`)
    .withCredentials()
    .send({ target_id: Number(targetId) })
  return res.body
}

export async function removeFromPlaylist(
  id: number,
  targetId: string | number,
): Promise<Playlist> {
  const res = await request
    .delete(`${rootURL}/${id}/items/${encodeURIComponent(targetId)}`)
    .withCredentials()
  return res.body
}
