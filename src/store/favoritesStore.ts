import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Favorite } from '../types'

export const STORAGE_KEY = 'dragonball-z:favorites:v1'

interface State {
  favorites: Favorite[]
}

interface Actions {
  /** Adiciona ou remove dos favoritos. Retorna true se passou a ser favorito. */
  toggleFavorite: (favorite: Favorite) => boolean
  removeFavorite: (kind: Favorite['kind'], id: number) => void
  clearFavorites: () => void
}

export type FavoritesStore = State & Actions

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favorites: [],

      toggleFavorite: (favorite) => {
        const { favorites } = get()
        const exists = favorites.some((f) => f.kind === favorite.kind && f.id === favorite.id)
        if (exists) {
          set({ favorites: favorites.filter((f) => !(f.kind === favorite.kind && f.id === favorite.id)) })
          return false
        }
        set({ favorites: [favorite, ...favorites] })
        return true
      },

      removeFavorite: (kind, id) => set((s) => ({ favorites: s.favorites.filter((f) => !(f.kind === kind && f.id === id)) })),

      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
