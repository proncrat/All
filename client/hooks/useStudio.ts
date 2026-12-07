import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteStudioItem, getStudio, updateStudioItem } from '../apis/studioapi'
import type { StudioType } from '@/client/models/studio'

export function useStudio(enabled = true) {
  return useQuery({
    queryKey: ['studio'],
    queryFn: getStudio,
    enabled,
  })
}

/** Content shows up in lots of places; refresh them all after a change. */
function useRefreshAll() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries()
}

export function useUpdateStudioItem() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (vars: {
      type: StudioType
      id: number
      title?: string
      description?: string
    }) =>
      updateStudioItem(vars.type, vars.id, {
        title: vars.title,
        description: vars.description,
      }),
    onSuccess: refresh,
  })
}

export function useDeleteStudioItems() {
  const refresh = useRefreshAll()
  return useMutation({
    // one request per item; stops at the first failure
    mutationFn: async (items: { type: StudioType; id: number }[]) => {
      for (const { type, id } of items) await deleteStudioItem(type, id)
    },
    onSettled: refresh,
  })
}
