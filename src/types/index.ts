export interface CharacterSummary {
  id: number
  name: string
  ki: string
  maxKi: string
  race: string
  gender: string
  image: string
  affiliation: string
  description: string
}

export interface Transformation {
  id: number
  name: string
  image: string
  ki: string
}

export interface PlanetSummary {
  id: number
  name: string
  isDestroyed: boolean
  description: string
  image: string
}

export interface CharacterDetail extends CharacterSummary {
  originPlanet: PlanetSummary | null
  transformations: Transformation[]
}

export interface PlanetDetail extends PlanetSummary {
  characters: CharacterSummary[]
}

export type FavoriteKind = 'character' | 'planet'

export interface Favorite {
  kind: FavoriteKind
  id: number
  name: string
  image: string
  subtitle: string
}
