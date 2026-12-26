import type { CharacterDetail, CharacterSummary, PlanetDetail, PlanetSummary, Transformation } from '../types'
import { ApiError, getJson } from './http'

export const API_URL = 'https://dragonball-api.com/api'
const SERVICE = 'Dragon Ball API'

interface RawCharacter {
  id: number
  name: string
  ki?: string
  maxKi?: string
  race?: string
  gender?: string
  description?: string
  image?: string
  affiliation?: string
}

interface RawPlanet {
  id: number
  name: string
  isDestroyed?: boolean
  description?: string
  image?: string
}

interface RawTransformation {
  id: number
  name: string
  image?: string
  ki?: string
}

interface Page<T> {
  items: T[]
}

export function mapCharacter(raw: RawCharacter): CharacterSummary {
  return {
    id: raw.id,
    name: raw.name,
    ki: raw.ki ?? '',
    maxKi: raw.maxKi ?? '',
    race: raw.race ?? 'Unknown',
    gender: raw.gender ?? 'Unknown',
    image: raw.image ?? '',
    affiliation: raw.affiliation ?? 'Other',
    description: raw.description ?? '',
  }
}

export function mapPlanet(raw: RawPlanet): PlanetSummary {
  return {
    id: raw.id,
    name: (raw.name ?? '').trim(),
    isDestroyed: !!raw.isDestroyed,
    description: raw.description ?? '',
    image: raw.image ?? '',
  }
}

const mapTransformation = (raw: RawTransformation): Transformation => ({
  id: raw.id,
  name: raw.name,
  image: raw.image ?? '',
  ki: raw.ki ?? '',
})

export function mapCharacterDetail(raw: RawCharacter & { originPlanet?: RawPlanet | null; transformations?: RawTransformation[] }): CharacterDetail {
  return {
    ...mapCharacter(raw),
    originPlanet: raw.originPlanet ? mapPlanet(raw.originPlanet) : null,
    transformations: (raw.transformations ?? []).map(mapTransformation),
  }
}

export function mapPlanetDetail(raw: RawPlanet & { characters?: RawCharacter[] }): PlanetDetail {
  return {
    ...mapPlanet(raw),
    characters: (raw.characters ?? []).map(mapCharacter),
  }
}

export async function fetchCharacters(): Promise<CharacterSummary[]> {
  const data = await getJson<Page<RawCharacter>>(`${API_URL}/characters?limit=100`, SERVICE)
  if (!data || !Array.isArray(data.items)) throw new ApiError('Resposta inesperada da Dragon Ball API.')
  return data.items.map(mapCharacter)
}

export async function fetchCharacter(id: number | string): Promise<CharacterDetail> {
  const data = await getJson<RawCharacter & { originPlanet?: RawPlanet | null; transformations?: RawTransformation[] }>(
    `${API_URL}/characters/${encodeURIComponent(String(id))}`,
    SERVICE,
    'Personagem não encontrado.',
  )
  if (!data || typeof data.id !== 'number') throw new ApiError('Personagem não encontrado.')
  return mapCharacterDetail(data)
}

export async function fetchPlanets(): Promise<PlanetSummary[]> {
  const data = await getJson<Page<RawPlanet>>(`${API_URL}/planets?limit=50`, SERVICE)
  if (!data || !Array.isArray(data.items)) throw new ApiError('Resposta inesperada da Dragon Ball API.')
  return data.items.map(mapPlanet)
}

export async function fetchPlanet(id: number | string): Promise<PlanetDetail> {
  const data = await getJson<RawPlanet & { characters?: RawCharacter[] }>(
    `${API_URL}/planets/${encodeURIComponent(String(id))}`,
    SERVICE,
    'Planeta não encontrado.',
  )
  if (!data || typeof data.id !== 'number') throw new ApiError('Planeta não encontrado.')
  return mapPlanetDetail(data)
}
