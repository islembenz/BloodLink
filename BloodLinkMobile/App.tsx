import React, { useState } from 'react';
import { 
  StatusBar, 
  StyleSheet, 
  useColorScheme, 
  View, 
  TouchableOpacity, 
  Text,
  Dimensions,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

// Import des écrans
import BloodRequestStatus from './src/screens/BloodRequestStatus';
import CreateBloodRequest from './src/screens/CreateBloodRequest';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import EligibilityQuizScreen from './src/screens/EligibilityQuizScreen';
import HistoryScreen from './src/screens/HistoryScreen';

// Import API
import { registerDonor } from './src/api/authService';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  muted: '#64748B',
  white: '#FFFFFF'
};

function AppContent() {
  const isDarkMode = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  
  const [currentScreen, setCurrentScreen] = useState('LOGIN');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEligible, setUserEligible] = useState(true);
  const [tempRegData, setTempRegData] = useState<any>(null);

  const handleFinalizeRegister = async (eligible: boolean) => {
    if (!tempRegData) return;
    
    setUserEligible(eligible);
    
    // Appel réel à Firebase pour créer l'utilisateur
    const result = await registerDonor(
      tempRegData.email, 
      tempRegData.password, 
      tempRegData.name, 
      tempRegData.bloodType
    );

    if (result.success) {
      setIsAuthenticated(true);
      setCurrentScreen('HOME');
    } else {
      Alert.alert("Erreur d'inscription", result.error);
      setCurrentScreen('REGISTER');
    }
  };

  const renderScreen = () => {
    if (!isAuthenticated) {
      switch (currentScreen) {
        case 'LOGIN': return <LoginScreen onLogin={() => setIsAuthenticated(true)} onGoToRegister={() => setCurrentScreen('REGISTER')} />;
        case 'REGISTER': return <RegisterScreen onNext={(data) => { setTempRegData(data); setCurrentScreen('QUIZ'); }} onBack={() => setCurrentScreen('LOGIN')} />;
        case 'QUIZ': return <EligibilityQuizScreen onComplete={handleFinalizeRegister} onBack={() => setCurrentScreen('REGISTER')} />;
      }
    }

    switch (currentScreen) {
      case 'HOME': return <HomeScreen eligible={userEligible} onNavigate={(s) => setCurrentScreen(s)} />;
      case 'CREATE': return <CreateBloodRequest onBroadcast={() => setCurrentScreen('STATUS')} />;
      case 'STATUS': return <BloodRequestStatus onBack={() => setCurrentScreen('HOME')} />;
      case 'HISTORY': return <HistoryScreen onBack={() => setCurrentScreen('PROFILE')} />;
      case 'PROFILE': return <ProfileScreen onGoToHistory={() => setCurrentScreen('HISTORY')} onLogout={() => { setIsAuthenticated(false); setCurrentScreen('LOGIN'); }} />;
      default: return <HomeScreen eligible={userEligible} onNavigate={(s) => setCurrentScreen(s)} />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {renderScreen()}

      {isAuthenticated && currentScreen !== 'STATUS' && currentScreen !== 'HISTORY' && (
        <View style={[styles.tabBarContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.tabBar}>
            <TabItem label="Accueil" icon="home" active={currentScreen === 'HOME' || currentScreen === 'LOGIN'} onPress={() => setCurrentScreen('HOME')} />
            <TabItem label="Demander" icon="plus-circle" active={currentScreen === 'CREATE'} onPress={() => setCurrentScreen('CREATE')} isCentral />
            <TabItem label="Profil" icon="account" active={currentScreen === 'PROFILE'} onPress={() => setCurrentScreen('PROFILE')} />
          </View>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const TabItem = ({ label, icon, active, onPress, isCentral = false }) => (
  <TouchableOpacity onPress={onPress} style={[styles.tabItem, isCentral && styles.centralTab]} activeOpacity={0.7} >
    <View style={isCentral ? styles.centralIconBg : null}>
      <Icon name={icon} size={isCentral ? 32 : 24} color={active ? COLORS.primary : (isCentral ? 'white' : COLORS.muted)} />
    </View>
    {!isCentral && <Text style={[styles.tabLabel, active && styles.activeLabel]}>{label}</Text>}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  tabBarContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, backgroundColor: 'transparent' },
  tabBar: { flexDirection: 'row', height: 70, backgroundColor: 'white', borderRadius: 35, alignItems: 'center', justifyContent: 'space-around', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 15, elevation: 8, borderWidth: 1, borderColor: '#F1F5F9' },
  tabItem: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  centralTab: { marginTop: -40 },
  centralIconBg: { backgroundColor: COLORS.primary, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8, borderWidth: 4, borderColor: 'white' },
  tabLabel: { fontSize: 10, fontWeight: '800', color: COLORS.muted, marginTop: 4 },
  activeLabel: { color: COLORS.primary }
});