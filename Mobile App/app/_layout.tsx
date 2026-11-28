import { Stack } from 'expo-router';
import { ImeiProvider } from '../src/context/ImeiContext';

export default function RootLayout() {
  return (
    <ImeiProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(Auth)/login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(modal)/modal" />
      </Stack>
    </ImeiProvider>
  );
}
