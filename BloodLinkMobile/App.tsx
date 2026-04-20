/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import BloodRequestStatus from './src/screens/BloodRequestStatus';
import CreateBloodRequest from './src/screens/CreateBloodRequest';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [currentScreen, setCurrentScreen] = React.useState('CREATE');

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {currentScreen === 'CREATE' ? (
        <CreateBloodRequest onBroadcast={() => setCurrentScreen('STATUS')} />
      ) : (
        <BloodRequestStatus onBack={() => setCurrentScreen('CREATE')} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
