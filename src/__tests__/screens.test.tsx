import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import CharactersScreen from '../app/index'
import PlanetsScreen from '../app/planets'
import FavoritesScreen from '../app/favorites'
import CharacterDetailScreen from '../app/character/[id]'
import PlanetDetailScreen from '../app/planet/[id]'
import { useFavoritesStore } from '../store/favoritesStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: CharactersScreen,
  planets: PlanetsScreen,
  favorites: FavoritesScreen,
  'character/[id]': CharacterDetailScreen,
  'planet/[id]': PlanetDetailScreen,
}

const characters = [
  { id: 1, name: 'Goku', ki: '60.000.000', maxKi: '90 Septillion', race: 'Saiyan', gender: 'Male', image: 'goku.webp', affiliation: 'Z Fighter', description: 'Protagonista' },
  { id: 2, name: 'Vegeta', ki: '54.000.000', maxKi: '19 Septillion', race: 'Saiyan', gender: 'Male', image: 'vegeta.webp', affiliation: 'Z Fighter', description: 'Príncipe' },
  { id: 3, name: 'Piccolo', ki: '2.000.000', maxKi: '500.000.000', race: 'Namekian', gender: 'Male', image: 'piccolo.webp', affiliation: 'Z Fighter', description: 'Namekuseijin' },
  { id: 4, name: 'Freezer', ki: '530.000', maxKi: '52 Septillion', race: 'Frieza Race', gender: 'Male', image: 'freezer.webp', affiliation: 'Army of Frieza', description: 'Tirano' },
]

const planets = [
  { id: 1, name: 'Namek', isDestroyed: true, description: 'Planeta natal dos Namekuseijins.', image: 'namek.webp' },
  { id: 2, name: 'Tierra', isDestroyed: false, description: 'Planeta principal.', image: 'tierra.webp' },
]

const gokuDetail = {
  ...characters[0],
  originPlanet: planets[1],
  transformations: [
    { id: 1, name: 'Goku SSJ', image: 'ssj.webp', ki: '3 Billion' },
    { id: 2, name: 'Goku SSJ2', image: 'ssj2.webp', ki: '6 Billion' },
  ],
}

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number }

const routeFetch = (handler?: Handler) => {
  const fn = jest.fn(async (url: string) => {
    if (handler) {
      const custom = handler(url)
      if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    }
    if (/\/characters\/\d+/.test(url)) return { ok: true, status: 200, json: async () => gokuDetail }
    if (url.includes('/characters')) return { ok: true, status: 200, json: async () => ({ items: characters }) }
    if (/\/planets\/\d+/.test(url)) return { ok: true, status: 200, json: async () => ({ ...planets[0], characters: [characters[2]] }) }
    if (url.includes('/planets')) return { ok: true, status: 200, json: async () => ({ items: planets }) }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useFavoritesStore.setState({ favorites: [] })
  routeFetch()
})

describe('tela de personagens', () => {
  it('lista os personagens com raça traduzida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Goku')).toBeTruthy()
    expect(screen.getByText('4 personagens encontrados')).toBeTruthy()
    expect(screen.getAllByText('Saiyajin')).toHaveLength(3)
    expect(screen.getByText('Piccolo')).toBeTruthy()
  })

  it('filtra por nome', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Goku')
    await fireEvent.changeText(screen.getByLabelText('Buscar personagem pelo nome…'), 'picc')
    await waitFor(() => expect(screen.queryByText('Goku')).toBeNull())
    expect(screen.getByText('Piccolo')).toBeTruthy()
    expect(screen.getByText('1 personagem encontrado')).toBeTruthy()
  })

  it('filtra por raça e afiliação', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Goku')
    await fireEvent.press(screen.getByLabelText('Namekuseijin'))
    await waitFor(() => expect(screen.queryByText('Vegeta')).toBeNull())
    expect(screen.getByText('Piccolo')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Namekuseijin'))
    await fireEvent.press(screen.getByLabelText('Exército do Freeza'))
    await waitFor(() => expect(screen.queryByText('Goku')).toBeNull())
    expect(screen.getByText('Freezer')).toBeTruthy()
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Goku')
    await fireEvent.changeText(screen.getByLabelText('Buscar personagem pelo nome…'), 'zzzz')
    expect(await screen.findByText('Nenhum personagem encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar filtros'))
    expect(await screen.findByText('Goku')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch((url) => (fail && url.includes('/characters?') ? { body: {}, ok: false, status: 503 } : (undefined as never)))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText(/respondeu com erro \(503\)/)).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Goku')).toBeTruthy()
  })

  it('favorita um personagem pela estrela do card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Goku aos favoritos'))
    expect(useFavoritesStore.getState().favorites.map((f) => f.name)).toEqual(['Goku'])
    expect(screen.getByLabelText('Remover Goku dos favoritos')).toBeTruthy()
  })

  it('abre a ficha do personagem', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Ver ficha de Vegeta'))
    expect(await screen.findByText('Transformações · 2 formas')).toBeTruthy()
  })
})

describe('ficha do personagem', () => {
  it('mostra ki, planeta de origem e transformações', async () => {
    await renderRouter(routes, { initialUrl: '/character/1' })
    expect(await screen.findByText('90 septilhões')).toBeTruthy()
    expect(screen.getByText('Terra')).toBeTruthy()
    expect(screen.getByText('Goku SSJ')).toBeTruthy()
    expect(screen.getByText('Ki 3 bilhões')).toBeTruthy()
  })

  it('adiciona e remove dos favoritos', async () => {
    await renderRouter(routes, { initialUrl: '/character/1' })
    await fireEvent.press(await screen.findByText('☆ Adicionar aos favoritos'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(1)
    await fireEvent.press(screen.getByText('⭐ Remover dos favoritos'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(0)
  })

  it('mostra erro quando o personagem não existe', async () => {
    routeFetch((url) => (/\/characters\/\d+/.test(url) ? { body: {}, ok: false, status: 404 } : (undefined as never)))
    await renderRouter(routes, { initialUrl: '/character/999' })
    expect(await screen.findByText('Personagem não encontrado.')).toBeTruthy()
  })
})

describe('tela de planetas', () => {
  it('lista planetas com status e nome traduzido', async () => {
    await renderRouter(routes, { initialUrl: '/planets' })
    expect(await screen.findByText('Namek')).toBeTruthy()
    expect(screen.getByText('Terra')).toBeTruthy()
    expect(screen.getByText('💥 Destruído')).toBeTruthy()
    expect(screen.getByText('2 planetas')).toBeTruthy()
  })

  it('filtra planetas destruídos', async () => {
    await renderRouter(routes, { initialUrl: '/planets' })
    await screen.findByText('Namek')
    await fireEvent.press(screen.getByLabelText('Destruídos'))
    await waitFor(() => expect(screen.queryByText('Terra')).toBeNull())
    expect(screen.getByText('1 planeta')).toBeTruthy()
  })

  it('mostra erro ao falhar o carregamento', async () => {
    routeFetch((url) => (url.includes('/planets?') ? { body: {}, ok: false, status: 500 } : (undefined as never)))
    await renderRouter(routes, { initialUrl: '/planets' })
    expect(await screen.findByText(/respondeu com erro \(500\)/)).toBeTruthy()
    expect(screen.getByText('Tentar novamente')).toBeTruthy()
  })

  it('abre o detalhe do planeta com seus personagens', async () => {
    await renderRouter(routes, { initialUrl: '/planets' })
    await fireEvent.press(await screen.findByLabelText('Ver planeta Namek'))
    expect(await screen.findByText(/Habitantes e visitantes/)).toBeTruthy()
    expect(screen.getByText(/Habitantes e visitantes · 1 personagem/)).toBeTruthy()
    expect(screen.getByText('Piccolo')).toBeTruthy()
  })
})

describe('tela de favoritos', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })

  it('lista favoritos, filtra por tipo e remove', async () => {
    useFavoritesStore.setState({
      favorites: [
        { kind: 'planet', id: 1, name: 'Namek', image: '', subtitle: 'Planeta destruído' },
        { kind: 'character', id: 1, name: 'Goku', image: '', subtitle: 'Saiyajin' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('2 favoritos salvos no aparelho.')).toBeTruthy()
    await fireEvent.press(screen.getAllByLabelText('Planetas')[1])
    await waitFor(() => expect(screen.queryByText('Goku')).toBeNull())
    await fireEvent.press(screen.getByLabelText('Remover Namek dos favoritos'))
    expect(await screen.findByText('Nada neste filtro')).toBeTruthy()
  })

  it('limpa todos os favoritos com confirmação', async () => {
    useFavoritesStore.setState({ favorites: [{ kind: 'character', id: 1, name: 'Goku', image: '', subtitle: 'Saiyajin' }] })
    await renderRouter(routes, { initialUrl: '/favorites' })
    await fireEvent.press(await screen.findByText('Limpar favoritos'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })
})
