import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { CharacterSummary } from '../types'
import { affiliationLabel, raceLabel } from '../utils/dragonball'
import { RemoteImage } from './RemoteImage'

interface Props {
  character: CharacterSummary
  favorite: boolean
  onPress: () => void
  onToggleFavorite: () => void
}

export function CharacterCard({ character, favorite, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${character.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.imageBox}>
        <RemoteImage uri={character.image} label={character.name} style={styles.image} fallback="🥋" />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {character.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {raceLabel(character.race)}
        </Text>
        <Text style={styles.affiliation} numberOfLines={1}>
          {affiliationLabel(character.affiliation)}
        </Text>
      </View>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remover ${character.name} dos favoritos` : `Adicionar ${character.name} aos favoritos`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        style={styles.star}
      >
        <Text style={styles.starText}>{favorite ? '⭐' : '☆'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  imageBox: { height: 170, backgroundColor: colors.surfaceAlt, paddingVertical: 8 },
  image: { width: '100%', height: '100%' },
  body: { padding: 12, gap: 2, paddingRight: 36 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  meta: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  affiliation: { color: colors.textMuted, fontSize: 12 },
  star: { position: 'absolute', right: 8, bottom: 10, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 20, color: colors.accent },
})
