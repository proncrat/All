import {
  Disc3,
  FileText,
  Film,
  Image as ImageIcon,
  Music,
  Video,
  type LucideIcon,
} from 'lucide-react'
import type { StudioType } from '@/client/apis/studioapi'

export const TYPE_META: Record<
  StudioType,
  { label: string; plural: string; Icon: LucideIcon }
> = {
  video: { label: 'Video', plural: 'Videos', Icon: Video },
  short: { label: 'Short', plural: 'Shorts', Icon: Film },
  post: { label: 'Post', plural: 'Posts', Icon: FileText },
  photo: { label: 'Photo', plural: 'Photos', Icon: ImageIcon },
  song: { label: 'Song', plural: 'Songs', Icon: Music },
  album: { label: 'Album', plural: 'Albums', Icon: Disc3 },
}

export const TYPE_ORDER: StudioType[] = [
  'video',
  'short',
  'post',
  'photo',
  'song',
  'album',
]

export function itemKey(i: { type: StudioType; id: number }) {
  return `${i.type}:${i.id}`
}
