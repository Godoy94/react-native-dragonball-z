import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEY, useFavoritesStore } from './favoritesStore'
import type { Favorite } from '../types'

const goku: Favorite = { kind: 'character', id: 1, name: 'Goku', image: 'goku.webp', subtitle: 'Saiyajin' }
const namek: Favorite = { kind: 'planet', id: 1, name: 'Namek', image: 'namek.webp', subtitle: 'Planeta destruído' }

beforeEach(async () => {
  useFavoritesStore.setState({ favorites: [] })
  await AsyncStorage.clear()
})

describe('favoritesStore', () => {
  it('adiciona e remove favoritos', () => {
    expect(useFavoritesStore.getState().toggleFavorite(goku)).toBe(true)
    expect(useFavoritesStore.getState().favorites).toEqual([goku])
    expect(useFavoritesStore.getState().toggleFavorite(goku)).toBe(false)
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('diferencia personagem e planeta com o mesmo id', () => {
    useFavoritesStore.getState().toggleFavorite(goku)
    useFavoritesStore.getState().toggleFavorite(namek)
    expect(useFavoritesStore.getState().favorites).toHaveLength(2)
    useFavoritesStore.getState().removeFavorite('planet', 1)
    expect(useFavoritesStore.getState().favorites).toEqual([goku])
  })

  it('coloca o favorito mais recente primeiro e limpa tudo', () => {
    useFavoritesStore.getState().toggleFavorite(goku)
    useFavoritesStore.getState().toggleFavorite(namek)
    expect(useFavoritesStore.getState().favorites[0]).toEqual(namek)
    useFavoritesStore.getState().clearFavorites()
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useFavoritesStore.getState().toggleFavorite(goku)
    await new Promise((r) => setTimeout(r, 0))
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    expect(raw).toContain('Goku')
  })
})
