import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { colors } from '../theme/colors'

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen name="index" options={{ title: '🐉 Dragon Ball Z Dex' }} />
        <Stack.Screen name="planets" options={{ title: '🐉 Dragon Ball Z Dex' }} />
        <Stack.Screen name="favorites" options={{ title: '🐉 Dragon Ball Z Dex' }} />
        <Stack.Screen name="character/[id]" options={{ title: 'Personagem' }} />
        <Stack.Screen name="planet/[id]" options={{ title: 'Planeta' }} />
      </Stack>
    </SafeAreaProvider>
  )
}
