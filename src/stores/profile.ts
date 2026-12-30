import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Address, Allergen, Diet, PaymentMethod } from '@/types'

interface Profile {
  name: string
  phone: string
  addresses: Address[]
  addressId: string | null
  diet: Diet | 'any'
  avoid: Allergen[]
  favourites: string[]
  payment: PaymentMethod
  sound: boolean
  set: (patch: Partial<Omit<Profile, 'set' | 'saveAddress' | 'removeAddress' | 'toggleFavourite'>>) => void
  saveAddress: (a: Address) => void
  removeAddress: (id: string) => void
  toggleFavourite: (kitchenId: string) => void
}

/** Kept on this device only. */
export const useProfile = create<Profile>()(
  persist(
    (set) => ({
      name: '',
      phone: '',
      addresses: [],
      addressId: null,
      diet: 'any',
      avoid: [],
      favourites: [],
      payment: 'momo-mtn',
      sound: true,
      set,
      saveAddress: (a) => set((s) => ({ addresses: [a, ...s.addresses.filter((x) => x.id !== a.id)], addressId: a.id })),
      removeAddress: (id) =>
        set((s) => {
          const addresses = s.addresses.filter((a) => a.id !== id)
          return { addresses, addressId: s.addressId === id ? (addresses[0]?.id ?? null) : s.addressId }
        }),
      toggleFavourite: (id) =>
        set((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((f) => f !== id) : [...s.favourites, id] })),
    }),
    { name: 'bazar.profile.v1' },
  ),
)

export const useAddress = () => useProfile((s) => s.addresses.find((a) => a.id === s.addressId) ?? null)
