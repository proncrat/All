import request from 'superagent'
import type {
  PostUploadResult,
  ProgressFn,
  SongUploadResult,
  VideoUploadResult,
} from '@/client/models/upload'

const rootURL = new URL(`/api/v1/upload`, document.baseURI)

async function upload<T>(
  path: string,
  data: FormData,
  onProgress?: ProgressFn,
): Promise<T> {
  try {
    const response = await request
      .post(`${rootURL}/${path}`)
      .withCredentials()
      .on('progress', (e) => {
        if (e.direction === 'upload' && e.percent != null) {
          onProgress?.(Math.round(e.percent))
        }
      })
      .send(data)
    return response.body as T
  } catch (err) {
    // Surface the server's message (e.g. "Name is required") when it sent one
    const message = (err as { response?: { body?: { message?: string } } })
      .response?.body?.message
    throw new Error(message || 'Upload failed. Please try again.')
  }
}

export function uploadVideo(data: FormData, onProgress?: ProgressFn) {
  return upload<VideoUploadResult>('video', data, onProgress)
}

export function uploadSong(data: FormData, onProgress?: ProgressFn) {
  return upload<SongUploadResult>('song', data, onProgress)
}

export function uploadPost(data: FormData, onProgress?: ProgressFn) {
  return upload<PostUploadResult>('post', data, onProgress)
}
