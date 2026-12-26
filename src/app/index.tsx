import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { CharacterCard } from '../components/CharacterCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchCharacters } from '../services/dragonballApi'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import { affiliationLabel, filterCharacters, isFavorite, pluralize, raceLabel, uniqueValues } from '../utils/dragonball'

export default function CharactersScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(fetchCharacters, [])

  const [query, setQuery] = useState('')
  const [race, setRace] = useState<string | null>(null)
  const [affiliation, setAffiliation] = useState<string | null>(null)

  const all = useMemo(() => data ?? [], [data])
  const races = useMemo(() => uniqueValues(all, 'race'), [all])
  const affiliations = useMemo(() => uniqueValues(all, 'affiliation'), [all])
  const visible = useMemo(() => filterCharacters(all, { query, race, affiliation }), [all, query, race, affiliation])
  const hasFilters = !!query || !!race || !!affiliation

  const clearFilters = () => {
    setQuery('')
    setRace(null)
    setAffiliation(null)
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="characters" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Enciclopédia Dragon Ball</Text>
              <Text style={styles.heroText}>Personagens, transformações e planetas direto da Dragon Ball API.</Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar personagem pelo nome…" />
            <Text style={styles.filterLabel}>Raça</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={race === null} onPress={() => setRace(null)} />
              {races.map((r) => (
                <Chip key={r} label={raceLabel(r)} selected={race === r} onPress={() => setRace(race === r ? null : r)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Afiliação</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={affiliation === null} onPress={() => setAffiliation(null)} />
              {affiliations.map((a) => (
                <Chip key={a} label={affiliationLabel(a)} selected={affiliation === a} onPress={() => setAffiliation(affiliation === a ? null : a)} />
              ))}
            </ScrollView>
            {!loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {pluralize(visible.length, 'personagem encontrado', 'personagens encontrados')}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <CharacterCard
              character={item}
              favorite={isFavorite(favorites, 'character', item.id)}
              onPress={() => router.push({ pathname: '/character/[id]', params: { id: String(item.id) } })}
              onToggleFavorite={() =>
                toggleFavorite({
                  kind: 'character',
                  id: item.id,
                  name: item.name,
                  image: item.image,
                  subtitle: raceLabel(item.race),
                })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando personagens…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="🐉"
              title="Nenhum personagem encontrado"
              hint={hasFilters ? 'Tente outro nome ou remova os filtros.' : 'A API não retornou personagens.'}
              actionLabel={hasFilters ? 'Limpar filtros' : 'Recarregar'}
              onAction={hasFilters ? clearFilters : reload}
            />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { gap: 8, paddingRight: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
  row: { gap: 12 },
  cell: { flex: 1, maxWidth: '48.5%' },
})
