import request from 'superagent'
import type { FollowBody, FollowRow } from '@/client/models/follow'
const rootURL = new URL(`/api/v1`, document.baseURI)

export async function addFollow(data: FollowBody) {
  const requestURL = request.post(`${rootURL}/follow`)
  const response = await requestURL.send(data)
  return response.body
}

export async function removeFollow(data: FollowBody) {
  const requestURL = request.post(`${rootURL}/follow/un`)
  const response = await requestURL.send(data)
  return response.body
}

/** Profiles that profile `id` follows. */
export async function getfollowing(id: number): Promise<FollowRow[]> {
  return request.get(`${rootURL}/follow/follower/${id}`).then((res) => res.body)
}

export async function getfollowers(id: number) {
  return request
    .get(`${rootURL}/follow/following/${id}`)
    .then((res) => res.body)
}
