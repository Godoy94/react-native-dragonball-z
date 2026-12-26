import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { RemoteImage } from '../../components/RemoteImage'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchPlanet } from '../../services/dragonballApi'
import { useFavoritesStore } from '../../store/favoritesStore'
import { colors } from '../../theme/colors'
import { isFavorite, planetLabel, pluralize, raceLabel } from '../../utils/dragonball'

export default function PlanetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(() => fetchPlanet(id ?? ''), [id], !!id)

  if (loading) return <LoadingState label="Carregando planeta…" />
  if (error || !data) return <ErrorState message={error ?? 'Planeta não encontrado.'} onRetry={reload} />

  const label = planetLabel(data.name)
  const fav = isFavorite(favorites, 'planet', data.id)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: label }} />
      <View style={styles.hero}>
        <RemoteImage uri={data.image} label={label} style={styles.image} fallback="🪐" />
      </View>
      <View style={styles.titleRow}>
        <Text style={styles.name}>{label}</Text>
        <Badge label={data.isDestroyed ? '💥 Destruído' : '🌍 Intacto'} tone={data.isDestroyed ? 'danger' : 'success'} />
      </View>
      <Button
        label={fav ? '⭐ Remover dos favoritos' : '☆ Adicionar aos favoritos'}
        variant={fav ? 'secondary' : 'primary'}
        accessibilityLabel={fav ? `Remover ${label} dos favoritos` : `Adicionar ${label} aos favoritos`}
        onPress={() =>
          toggleFavorite({ kind: 'planet', id: data.id, name: label, image: data.image, subtitle: data.isDestroyed ? 'Planeta destruído' : 'Planeta intacto' })
        }
      />
      <Card style={{ gap: 8 }}>
        <Text style={styles.sectionTitle}>Sobre o planeta</Text>
        <Text style={styles.description}>{data.description || 'Sem descrição disponível.'}</Text>
        <Text style={styles.note}>Descrição no idioma original da API (espanhol).</Text>
      </Card>

      <Text style={styles.sectionTitle}>Habitantes e visitantes · {pluralize(data.characters.length, 'personagem', 'personagens')}</Text>
      {data.characters.length === 0 ? (
        <Card>
          <Text style={styles.description}>Nenhum personagem associado a este planeta.</Text>
        </Card>
      ) : (
        <View style={styles.grid}>
          {data.characters.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => router.push({ pathname: '/character/[id]', params: { id: String(c.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver ficha de ${c.name}`}
              style={({ pressed }) => [styles.character, pressed && { opacity: 0.85 }]}
            >
              <RemoteImage uri={c.image} label={c.name} style={styles.characterImage} fallback="🥋" />
              <Text style={styles.characterName} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.characterRace} numberOfLines={1}>
                {raceLabel(c.race)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 48 },
  hero: { height: 240, borderRadius: 22, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { color: colors.text, fontSize: 28, fontWeight: '900', flexShrink: 1 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  description: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  note: { color: colors.textMuted, fontSize: 11, fontStyle: 'italic', opacity: 0.8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  character: { width: '31%', backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 8, gap: 4, alignItems: 'center' },
  characterImage: { width: '100%', height: 100 },
  characterName: { color: colors.text, fontWeight: '800', fontSize: 13 },
  characterRace: { color: colors.textMuted, fontSize: 11 },
})
