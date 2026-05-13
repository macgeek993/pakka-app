// Placeholder - will redirect based on auth state
import { Redirect } from 'expo-router'
export default function Index() {
  return <Redirect href="/(auth)/welcome" />
}