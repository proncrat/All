import request from 'superagent'
import type { ProfileData } from '@/client/models/profile'

const rootURL = new URL(`/api/v1/customize`, document.baseURI)

/** Sends a multipart form (text fields + optional pfp/banner/bg files). */
export async function updateProfile(data: FormData): Promise<ProfileData> {
  const response = await request.put(`${rootURL}`).withCredentials().send(data)
  return response.body
}
