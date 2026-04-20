/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState } from 'react';

import { StatusBar, StyleSheet, useColorScheme, View, Modal, TouchableWithoutFeedback, TouchableOpacity, Text } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

import BloodRequestStatus from './src/screens/BloodRequestStatus';
import CreateBloodRequest from './src/screens/CreateBloodRequest';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [currentScreen, setCurrentScreen] = React.useState('HOME');
  const [menuVisible, setMenuVisible] = useState(false);

  const handleMenuNavigate = (screen: string) => {
    setMenuVisible(false);
    setCurrentScreen(screen);
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {currentScreen === 'HOME' ? (
        <HomeScreen onNavigate={(screen) => setCurrentScreen(screen)} onOpenMenu={() => setMenuVisible(true)} />
      ) : currentScreen === 'PROFILE' ? (
        <ProfileScreen onNavigate={(screen) => setCurrentScreen(screen)} onOpenMenu={() => setMenuVisible(true)} />
      ) : currentScreen === 'CREATE' ? (
        <CreateBloodRequest onBroadcast={() => setCurrentScreen('STATUS')} onBack={() => setCurrentScreen('HOME')} onOpenMenu={() => setMenuVisible(true)} />
      ) : (
        <BloodRequestStatus onBack={() => setCurrentScreen('CREATE')} onOpenMenu={() => setMenuVisible(true)} />
      )}

      {/* Global Bottom Sheet Menu Modal */}
      <Modal
        visible={menuVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
          
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Menu</Text>
            
            <TouchableOpacity style={styles.sheetItem} onPress={() => handleMenuNavigate('HOME')}>
              <View style={[styles.sheetIconContainer, { backgroundColor: '#f0f0f0' }]}>
                <Icon name="home" size={24} color="#1a1a1a" />
              </View>
              <Text style={styles.sheetItemText}>Accueil</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetItem} onPress={() => handleMenuNavigate('CREATE')}>
              <View style={[styles.sheetIconContainer, { backgroundColor: '#e5ffe5' }]}>
                <Icon name="plus-circle" size={24} color="#4dff4d" />
              </View>
              <Text style={styles.sheetItemText}>Demande</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetItem} onPress={() => handleMenuNavigate('STATUS')}>
              <View style={[styles.sheetIconContainer, { backgroundColor: '#e5f0ff' }]}>
                <Icon name="chart-box" size={24} color="#4d94ff" />
              </View>
              <Text style={styles.sheetItemText}>Suivi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetItem} onPress={() => handleMenuNavigate('PROFILE')}>
              <View style={[styles.sheetIconContainer, { backgroundColor: '#ffe5e5' }]}>
                <Icon name="account" size={24} color="#ff4d4d" />
              </View>
              <Text style={styles.sheetItemText}>Profil</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.closeButton} onPress={() => setMenuVisible(false)}>
              <Text style={styles.closeButtonText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 20,
  },
  sheetHandle: {
    width: 48,
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 24,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f4f4f4',
  },
  sheetIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetItemText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginLeft: 16,
  },
  closeButton: {
    marginTop: 24,
    backgroundColor: '#f4f4f4',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default App;
