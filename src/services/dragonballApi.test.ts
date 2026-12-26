import {
  fetchCharacter,
  fetchCharacters,
  fetchPlanet,
  fetchPlanets,
  mapCharacter,
  mapCharacterDetail,
  mapPlanet,
} from './dragonballApi'
import { ApiError } from './http'

const goku = { id: 1, name: 'Goku', ki: '60.000.000', maxKi: '90 Septillion', race: 'Saiyan', gender: 'Male', image: 'goku.webp', affiliation: 'Z Fighter', description: 'Protagonista' }
const namek = { id: 1, name: 'Namek', isDestroyed: true, description: 'Planeta natal', image: 'namek.webp' }

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapeamento', () => {
  it('preenche campos ausentes do personagem', () => {
    expect(mapCharacter({ id: 9, name: 'Misterioso' })).toEqual({
      id: 9,
      name: 'Misterioso',
      ki: '',
      maxKi: '',
      race: 'Unknown',
      gender: 'Unknown',
      image: '',
      affiliation: 'Other',
      description: '',
    })
  })

  it('remove espaços do nome do planeta', () => {
    expect(mapPlanet({ id: 14, name: 'Planeta de Bills ' }).name).toBe('Planeta de Bills')
  })

  it('mapeia planeta de origem e transformações', () => {
    const detail = mapCharacterDetail({
      ...goku,
      originPlanet: { id: 3, name: 'Vegeta', isDestroyed: true },
      transformations: [{ id: 1, name: 'Goku SSJ', ki: '3 Billion' }],
    })
    expect(detail.originPlanet?.name).toBe('Vegeta')
    expect(detail.originPlanet?.isDestroyed).toBe(true)
    expect(detail.transformations).toEqual([{ id: 1, name: 'Goku SSJ', image: '', ki: '3 Billion' }])
  })

  it('aceita personagem sem planeta e sem transformações', () => {
    const detail = mapCharacterDetail(goku)
    expect(detail.originPlanet).toBeNull()
    expect(detail.transformations).toEqual([])
  })
})

describe('fetchCharacters', () => {
  it('busca a lista completa e mapeia', async () => {
    const fn = mockFetch({ items: [goku], meta: {} })
    const list = await fetchCharacters()
    expect(fn).toHaveBeenCalledWith('https://dragonball-api.com/api/characters?limit=100')
    expect(list[0].name).toBe('Goku')
  })

  it('rejeita resposta inesperada', async () => {
    mockFetch({ erro: true })
    await expect(fetchCharacters()).rejects.toThrow(/inesperada/)
  })

  it('trata erro HTTP e limite de requisições', async () => {
    mockFetch({}, { ok: false, status: 500 })
    await expect(fetchCharacters()).rejects.toThrow(/erro \(500\)/)
    mockFetch({}, { ok: false, status: 429 })
    await expect(fetchCharacters()).rejects.toThrow(/Aguarde/)
  })

  it('trata falha de rede', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed')) as unknown as typeof fetch
    await expect(fetchCharacters()).rejects.toThrow(/Sem conexão/)
  })
})

describe('fetchCharacter', () => {
  it('retorna o detalhe', async () => {
    const fn = mockFetch({ ...goku, originPlanet: { id: 2, name: 'Tierra' }, transformations: [] })
    const detail = await fetchCharacter(1)
    expect(fn).toHaveBeenCalledWith('https://dragonball-api.com/api/characters/1')
    expect(detail.originPlanet?.name).toBe('Tierra')
  })

  it('informa quando não encontra (404 e 400)', async () => {
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchCharacter(999)).rejects.toThrow('Personagem não encontrado.')
    mockFetch({}, { ok: false, status: 400 })
    await expect(fetchCharacter('abc')).rejects.toThrow(ApiError)
  })
})

describe('planetas', () => {
  it('lista planetas', async () => {
    const fn = mockFetch({ items: [namek] })
    const list = await fetchPlanets()
    expect(fn).toHaveBeenCalledWith('https://dragonball-api.com/api/planets?limit=50')
    expect(list).toEqual([{ id: 1, name: 'Namek', isDestroyed: true, description: 'Planeta natal', image: 'namek.webp' }])
  })

  it('detalha planeta com personagens', async () => {
    mockFetch({ ...namek, characters: [{ id: 3, name: 'Piccolo', race: 'Namekian' }] })
    const detail = await fetchPlanet(1)
    expect(detail.characters[0].name).toBe('Piccolo')
    expect(detail.characters[0].affiliation).toBe('Other')
  })

  it('informa planeta inexistente', async () => {
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchPlanet(999)).rejects.toThrow('Planeta não encontrado.')
  })
})
