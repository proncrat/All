import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addFollow,
  getfollowers,
  getfollowing,
  removeFollow,
} from '../apis/followclient'
import type { FollowBody } from '@/client/models/follow'

export function useAddFollow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: FollowBody) => {
      return addFollow(data)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['follow'] }),
  })
}

export function useDeleteFollow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: FollowBody) => {
      return removeFollow(data)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['follow'] }),
  })
}

// id may be missing until the signed-in profile loads; pass enable=false then
export function useGetFollowing(id: number | null | undefined, enable = true) {
  const query = useQuery({
    queryKey: ['follow', 'following'],
    queryFn: () => getfollowing(id as number),
    enabled: enable,
  })

  return {
    ...query,
  }
}

export function useGetFollower(id: number | null | undefined, enable = true) {
  const query = useQuery({
    queryKey: ['follow', 'followers'],
    queryFn: () => getfollowers(id as number),
    enabled: enable,
  })

  return {
    ...query,
  }
}
