import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// On pointe sur le nouveau fichier (attention à l'export nommé)
import { ProfileScreen } from './src/screens/ProfileScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <ProfileScreen />
    </SafeAreaProvider>
  );
}