import { QueryClient, useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { isActive, liveOrders, stampsOf, type OrderAction } from '@/lib/orders'
import { toast } from '@/stores/ui'
import type { KitchenState } from '@/types'
import { api } from '.'

export const queryClient = new QueryClient({
  // The local mock works offline, so do not hold requests back for a connection.
  defaultOptions: { queries: { staleTime: 60_000, networkMode: 'always' }, mutations: { networkMode: 'always' } },
})

/** Keeps every open screen in step with the backend. Call once at the root. */
export function useLiveUpdates() {
  useEffect(() => api.subscribe(() => void queryClient.invalidateQueries({ queryKey: ['live'] })), [])
}

const fail = (e: Error) => toast(e.message, 'error')

export const useKitchens = () => useQuery({ queryKey: ['kitchens'], queryFn: () => api.listKitchens(), staleTime: Infinity })
export const useKitchenStates = () => useQuery({ queryKey: ['live', 'kitchens'], queryFn: () => api.kitchenStates() }).data
export const useRiderOnline = () => useQuery({ queryKey: ['live', 'rider'], queryFn: () => api.riderOnline() }).data ?? false
export const useOrders = () => useQuery({ queryKey: ['live', 'orders'], queryFn: () => api.listOrders() })

export function useOrderHistory() {
  const { data = [] } = useOrders()
  return useMemo(() => {
    const live = liveOrders(data)
    return {
      active: data.filter(isActive),
      pastOrders: live.length,
      stamps: stampsOf(live),
      usedPromos: live.flatMap((o) => (o.quote.promo?.ok ? [o.quote.promo.code] : [])),
    }
  }, [data])
}

export const usePlaceOrder = () => useMutation({ mutationFn: api.placeOrder })
export const useOrderAction = () =>
  useMutation({ mutationFn: ({ id, action }: { id: string; action: OrderAction }) => api.act(id, action), onError: fail })
export const useUpdateKitchen = () =>
  useMutation({ mutationFn: ({ id, patch }: { id: string; patch: Partial<KitchenState> }) => api.updateKitchen(id, patch), onError: fail })

/** The current time, refreshed on an interval. */
export function useNow(everyMs = 30_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs)
    return () => clearInterval(t)
  }, [everyMs])
  return now
}
