import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { RemoteImage } from '../components/RemoteImage'
import { SearchBar } from '../components/SearchBar'
import { Badge, Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchPlanets } from '../services/dragonballApi'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import { filterPlanets, isFavorite, planetLabel, pluralize } from '../utils/dragonball'

type Status = 'all' | 'intact' | 'destroyed'

export default function PlanetsScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(fetchPlanets, [])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Status>('all')

  const visible = useMemo(() => filterPlanets(data ?? [], query, status), [data, query, status])
  const hasFilters = !!query || status !== 'all'

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="planets" />
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar planeta pelo nome…" />
            <View style={styles.chips}>
              <Chip label="Todos" selected={status === 'all'} onPress={() => setStatus('all')} />
              <Chip label="Intactos" emoji="🌍" selected={status === 'intact'} onPress={() => setStatus('intact')} />
              <Chip label="Destruídos" emoji="💥" selected={status === 'destroyed'} onPress={() => setStatus('destroyed')} />
            </View>
            {!loading && !error ? <Text style={styles.count}>{pluralize(visible.length, 'planeta', 'planetas')}</Text> : null}
          </View>
        }
        renderItem={({ item }) => {
          const fav = isFavorite(favorites, 'planet', item.id)
          const label = planetLabel(item.name)
          return (
            <Pressable
              onPress={() => router.push({ pathname: '/planet/[id]', params: { id: String(item.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver planeta ${label}`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <RemoteImage uri={item.image} label={label} style={styles.image} fallback="🪐" />
              <View style={styles.body}>
                <Text style={styles.name}>{label}</Text>
                <Badge label={item.isDestroyed ? '💥 Destruído' : '🌍 Intacto'} tone={item.isDestroyed ? 'danger' : 'success'} />
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
              </View>
              <Pressable
                onPress={() => toggleFavorite({ kind: 'planet', id: item.id, name: label, image: item.image, subtitle: item.isDestroyed ? 'Planeta destruído' : 'Planeta intacto' })}
                accessibilityRole="button"
                accessibilityLabel={fav ? `Remover ${label} dos favoritos` : `Adicionar ${label} aos favoritos`}
                accessibilityState={{ selected: fav }}
                hitSlop={8}
                style={styles.star}
              >
                <Text style={styles.starText}>{fav ? '⭐' : '☆'}</Text>
              </Pressable>
            </Pressable>
          )
        }}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando planetas…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="🪐"
              title="Nenhum planeta encontrado"
              hint={hasFilters ? 'Tente outro nome ou remova os filtros.' : 'A API não retornou planetas.'}
              actionLabel={hasFilters ? 'Limpar filtros' : 'Recarregar'}
              onAction={
                hasFilters
                  ? () => {
                      setQuery('')
                      setStatus('all')
                    }
                  : reload
              }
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center' },
  image: { width: 84, height: 84, borderRadius: 42 },
  body: { flex: 1, gap: 6, paddingRight: 28 },
  name: { color: colors.text, fontSize: 17, fontWeight: '800' },
  desc: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  star: { position: 'absolute', right: 10, top: 10 },
  starText: { fontSize: 20, color: colors.accent },
})
