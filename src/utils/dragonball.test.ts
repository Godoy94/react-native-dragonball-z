import type { CharacterSummary, PlanetSummary } from '../types'
import {
  affiliationLabel,
  favoriteKey,
  filterCharacters,
  filterPlanets,
  formatKi,
  genderLabel,
  isFavorite,
  normalize,
  planetLabel,
  pluralize,
  raceLabel,
  uniqueValues,
} from './dragonball'

const chars: CharacterSummary[] = [
  { id: 1, name: 'Goku', ki: '60.000.000', maxKi: '90 Septillion', race: 'Saiyan', gender: 'Male', image: '', affiliation: 'Z Fighter', description: '' },
  { id: 2, name: 'Vegeta', ki: '54.000.000', maxKi: '19.84 Septillion', race: 'Saiyan', gender: 'Male', image: '', affiliation: 'Z Fighter', description: '' },
  { id: 3, name: 'Piccolo', ki: '2.000.000', maxKi: '500.000.000', race: 'Namekian', gender: 'Male', image: '', affiliation: 'Z Fighter', description: '' },
  { id: 4, name: 'Freezer', ki: '530.000', maxKi: '52.71 Septillion', race: 'Frieza Race', gender: 'Male', image: '', affiliation: 'Army of Frieza', description: '' },
]

const planets: PlanetSummary[] = [
  { id: 1, name: 'Namek', isDestroyed: true, description: '', image: '' },
  { id: 2, name: 'Tierra', isDestroyed: false, description: '', image: '' },
]

describe('rótulos em pt-BR', () => {
  it('traduz raças, afiliações e gêneros conhecidos', () => {
    expect(raceLabel('Saiyan')).toBe('Saiyajin')
    expect(raceLabel('Frieza Race')).toBe('Raça do Freeza')
    expect(affiliationLabel('Z Fighter')).toBe('Guerreiro Z')
    expect(genderLabel('Female')).toBe('Feminino')
  })

  it('mantém valores desconhecidos e trata vazios', () => {
    expect(raceLabel('Kaioshin')).toBe('Kaioshin')
    expect(raceLabel('')).toBe('Desconhecida')
    expect(affiliationLabel('')).toBe('Outros')
  })

  it('traduz nomes de planetas e remove espaços', () => {
    expect(planetLabel('Tierra')).toBe('Terra')
    expect(planetLabel('Planeta de Bills ')).toBe('Planeta de Bills')
    expect(planetLabel('Namek')).toBe('Namek')
  })
})

describe('normalize', () => {
  it('remove acentos, caixa e espaços', () => {
    expect(normalize('  Kaiō ')).toBe('kaio')
    expect(normalize('SÃO')).toBe('sao')
  })
})

describe('filterCharacters', () => {
  it('filtra por nome sem diferenciar acentos ou caixa', () => {
    expect(filterCharacters(chars, { query: 'GOK', race: null, affiliation: null }).map((c) => c.name)).toEqual(['Goku'])
  })

  it('combina raça e afiliação', () => {
    const result = filterCharacters(chars, { query: '', race: 'Saiyan', affiliation: 'Z Fighter' })
    expect(result.map((c) => c.name)).toEqual(['Goku', 'Vegeta'])
  })

  it('retorna vazio quando nada combina', () => {
    expect(filterCharacters(chars, { query: 'bulma', race: null, affiliation: null })).toEqual([])
  })
})

describe('filterPlanets', () => {
  it('filtra pelo nome traduzido', () => {
    expect(filterPlanets(planets, 'terra', 'all').map((p) => p.id)).toEqual([2])
  })

  it('filtra por status', () => {
    expect(filterPlanets(planets, '', 'destroyed').map((p) => p.name)).toEqual(['Namek'])
    expect(filterPlanets(planets, '', 'intact').map((p) => p.name)).toEqual(['Tierra'])
  })
})

describe('utilidades', () => {
  it('lista valores únicos ordenados pelo rótulo', () => {
    expect(uniqueValues(chars, 'race')).toEqual(['Namekian', 'Frieza Race', 'Saiyan'])
    expect(uniqueValues(chars, 'affiliation')).toEqual(['Army of Frieza', 'Z Fighter'])
  })

  it('identifica favoritos por tipo e id', () => {
    const favs = [{ kind: 'planet' as const, id: 1, name: 'Namek', image: '', subtitle: '' }]
    expect(isFavorite(favs, 'planet', 1)).toBe(true)
    expect(isFavorite(favs, 'character', 1)).toBe(false)
    expect(favoriteKey('character', 7)).toBe('character:7')
  })

  it('pluraliza e formata ki', () => {
    expect(pluralize(1, 'planeta', 'planetas')).toBe('1 planeta')
    expect(pluralize(3, 'planeta', 'planetas')).toBe('3 planetas')
    expect(formatKi('90 Septillion')).toBe('90 septilhões')
    expect(formatKi('3 Billion')).toBe('3 bilhões')
    expect(formatKi('')).toBe('—')
  })
})
