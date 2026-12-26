import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { RemoteImage } from '../../components/RemoteImage'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchCharacter } from '../../services/dragonballApi'
import { useFavoritesStore } from '../../store/favoritesStore'
import { colors } from '../../theme/colors'
import { affiliationLabel, formatKi, genderLabel, isFavorite, planetLabel, pluralize, raceLabel } from '../../utils/dragonball'

export default function CharacterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(() => fetchCharacter(id ?? ''), [id], !!id)

  if (loading) return <LoadingState label="Carregando personagem…" />
  if (error || !data) return <ErrorState message={error ?? 'Personagem não encontrado.'} onRetry={reload} />

  const fav = isFavorite(favorites, 'character', data.id)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: data.name }} />
      <View style={styles.hero}>
        <RemoteImage uri={data.image} label={data.name} style={styles.image} fallback="🥋" />
      </View>
      <View style={styles.titleRow}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.name}>{data.name}</Text>
          <View style={styles.badges}>
            <Badge label={raceLabel(data.race)} tone="accent" />
            <Badge label={affiliationLabel(data.affiliation)} />
            <Badge label={genderLabel(data.gender)} tone="muted" />
          </View>
        </View>
      </View>

      <Button
        label={fav ? '⭐ Remover dos favoritos' : '☆ Adicionar aos favoritos'}
        variant={fav ? 'secondary' : 'primary'}
        accessibilityLabel={fav ? `Remover ${data.name} dos favoritos` : `Adicionar ${data.name} aos favoritos`}
        onPress={() =>
          toggleFavorite({ kind: 'character', id: data.id, name: data.name, image: data.image, subtitle: raceLabel(data.race) })
        }
      />

      <View style={styles.stats}>
        <Card style={styles.stat}>
          <Text style={styles.statLabel}>Ki base</Text>
          <Text style={styles.statValue}>{formatKi(data.ki)}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statLabel}>Ki máximo</Text>
          <Text style={styles.statValue}>{formatKi(data.maxKi)}</Text>
        </Card>
      </View>

      {data.originPlanet ? (
        <Pressable
          onPress={() => router.push({ pathname: '/planet/[id]', params: { id: String(data.originPlanet?.id) } })}
          accessibilityRole="button"
          accessibilityLabel={`Ver planeta de origem ${planetLabel(data.originPlanet.name)}`}
        >
          <Card style={styles.planet}>
            <RemoteImage uri={data.originPlanet.image} label={planetLabel(data.originPlanet.name)} style={styles.planetImage} fallback="🪐" />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.sectionLabel}>Planeta de origem</Text>
              <Text style={styles.planetName}>{planetLabel(data.originPlanet.name)}</Text>
              <Badge label={data.originPlanet.isDestroyed ? '💥 Destruído' : '🌍 Intacto'} tone={data.originPlanet.isDestroyed ? 'danger' : 'success'} />
            </View>
            <Text style={styles.chevron}>›</Text>
          </Card>
        </Pressable>
      ) : null}

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre</Text>
        <Text style={styles.description}>{data.description || 'Sem descrição disponível.'}</Text>
        <Text style={styles.note}>Descrição no idioma original da API (espanhol).</Text>
      </Card>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Transformações {data.transformations.length > 0 ? `· ${pluralize(data.transformations.length, 'forma', 'formas')}` : ''}
        </Text>
        {data.transformations.length === 0 ? (
          <Card>
            <Text style={styles.description}>Este personagem não tem transformações registradas.</Text>
          </Card>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.transformations}>
            {data.transformations.map((t) => (
              <View key={t.id} style={styles.transformation} accessibilityLabel={`${t.name}, ki ${formatKi(t.ki)}`}>
                <RemoteImage uri={t.image} label={t.name} style={styles.transformationImage} fallback="✨" />
                <Text style={styles.transformationName} numberOfLines={2}>
                  {t.name}
                </Text>
                <Text style={styles.transformationKi}>Ki {formatKi(t.ki)}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 48 },
  hero: { height: 300, borderRadius: 22, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', paddingVertical: 10 },
  image: { width: '100%', height: '100%' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  name: { color: colors.text, fontSize: 28, fontWeight: '900' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, gap: 4 },
  statLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  statValue: { color: colors.accent, fontSize: 18, fontWeight: '900' },
  planet: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planetImage: { width: 64, height: 64, borderRadius: 32 },
  sectionLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  planetName: { color: colors.text, fontSize: 17, fontWeight: '800' },
  chevron: { color: colors.textMuted, fontSize: 26 },
  section: { gap: 8 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  description: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  note: { color: colors.textMuted, fontSize: 11, fontStyle: 'italic', opacity: 0.8 },
  transformations: { gap: 10, paddingRight: 8 },
  transformation: { width: 140, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 10, gap: 4 },
  transformationImage: { width: '100%', height: 150 },
  transformationName: { color: colors.text, fontWeight: '800', fontSize: 13 },
  transformationKi: { color: colors.accent, fontSize: 12, fontWeight: '700' },
})
