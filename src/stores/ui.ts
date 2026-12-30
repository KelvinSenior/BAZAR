import { create } from 'zustand'
import { uid } from '@/lib/format'

interface Toast { id: string; message: string; tone: 'info' | 'error'; action?: { label: string; run: () => void } }
interface Ui {
  cartOpen: boolean
  addressOpen: boolean
  toasts: Toast[]
  set: (patch: Partial<Pick<Ui, 'cartOpen' | 'addressOpen'>>) => void
  dismiss: (id: string) => void
}

export const useUi = create<Ui>((set) => ({
  cartOpen: false,
  addressOpen: false,
  toasts: [],
  set,
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export function toast(message: string, tone: Toast['tone'] = 'info', action?: Toast['action']) {
  const id = uid()
  useUi.setState((s) => ({ toasts: [...s.toasts.filter((t) => t.message !== message).slice(-2), { id, message, tone, action }] }))
  setTimeout(() => useUi.getState().dismiss(id), action || tone === 'error' ? 6000 : 3200)
}
