import type { CharacterSummary, Favorite, FavoriteKind, PlanetSummary } from '../types'

const RACES: Record<string, string> = {
  Saiyan: 'Saiyajin',
  Human: 'Humano',
  Namekian: 'Namekuseijin',
  Android: 'Androide',
  'Frieza Race': 'Raça do Freeza',
  Majin: 'Majin',
  God: 'Deus',
  Angel: 'Anjo',
  Evil: 'Maligno',
  'Jiren Race': 'Raça do Jiren',
  Nucleico: 'Nucleico',
  'Nucleico benigno': 'Nucleico benigno',
  Unknown: 'Desconhecida',
}

const AFFILIATIONS: Record<string, string> = {
  'Z Fighter': 'Guerreiro Z',
  'Army of Frieza': 'Exército do Freeza',
  Freelancer: 'Independente',
  'Pride Troopers': 'Tropa do Orgulho',
  Villain: 'Vilão',
  Other: 'Outros',
  'Assistant of Beerus': 'Assistente de Bills',
  'Assistant of Vermoud': 'Assistente de Vermoud',
}

const GENDERS: Record<string, string> = {
  Male: 'Masculino',
  Female: 'Feminino',
  Unknown: 'Desconhecido',
}

const PLANETS: Record<string, string> = {
  Tierra: 'Terra',
  'Kaiō del Norte': 'Kaioh do Norte',
  'Planeta de Bills': 'Planeta de Bills',
  'Planeta del Gran Kaio': 'Planeta do Grande Kaioh',
  'Nucleo del Mundo': 'Núcleo do Mundo',
  'Planeta sagrado': 'Planeta Sagrado',
  'Nuevo Planeta Tsufrui': 'Novo Planeta Tsufur',
  'Templo móvil del Rey de Todo': 'Templo móvel do Rei de Tudo',
  Desconocido: 'Desconhecido',
  'Otro Mundo': 'Outro Mundo',
}

export const raceLabel = (race: string) => RACES[race] ?? (race || 'Desconhecida')
export const affiliationLabel = (a: string) => AFFILIATIONS[a] ?? (a || 'Outros')
export const genderLabel = (g: string) => GENDERS[g] ?? (g || 'Desconhecido')
export const planetLabel = (name: string) => PLANETS[name.trim()] ?? name.trim()

/** Remove acentos e caixa para buscas tolerantes. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export interface CharacterFilters {
  query: string
  race: string | null
  affiliation: string | null
}

export function filterCharacters(list: CharacterSummary[], filters: CharacterFilters): CharacterSummary[] {
  const q = normalize(filters.query)
  return list.filter((c) => {
    if (filters.race && c.race !== filters.race) return false
    if (filters.affiliation && c.affiliation !== filters.affiliation) return false
    if (q && !normalize(c.name).includes(q)) return false
    return true
  })
}

export function filterPlanets(list: PlanetSummary[], query: string, status: 'all' | 'intact' | 'destroyed'): PlanetSummary[] {
  const q = normalize(query)
  return list.filter((p) => {
    if (status === 'intact' && p.isDestroyed) return false
    if (status === 'destroyed' && !p.isDestroyed) return false
    if (q && !normalize(planetLabel(p.name)).includes(q) && !normalize(p.name).includes(q)) return false
    return true
  })
}

/** Valores distintos, ordenados pelo rótulo em pt-BR. */
export function uniqueValues(list: CharacterSummary[], key: 'race' | 'affiliation'): string[] {
  const label = key === 'race' ? raceLabel : affiliationLabel
  return [...new Set(list.map((c) => c[key]).filter(Boolean))].sort((a, b) => label(a).localeCompare(label(b), 'pt-BR'))
}

export const favoriteKey = (kind: FavoriteKind, id: number) => `${kind}:${id}`

export function isFavorite(favorites: Favorite[], kind: FavoriteKind, id: number): boolean {
  return favorites.some((f) => f.kind === kind && f.id === id)
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/** Ki vem como texto ("60.000.000", "3 Billion"); normaliza para exibição. */
export function formatKi(ki: string | null | undefined): string {
  if (!ki) return '—'
  return ki
    .replace(/\bBillion\b/gi, 'bilhões')
    .replace(/\bMillion\b/gi, 'milhões')
    .replace(/\bTrillion\b/gi, 'trilhões')
    .replace(/\bQuadrillion\b/gi, 'quatrilhões')
    .replace(/\bQuintillion\b/gi, 'quintilhões')
    .replace(/\bSextillion\b/gi, 'sextilhões')
    .replace(/\bSeptillion\b/gi, 'septilhões')
}
