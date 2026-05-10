import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
// react-native-maps est utilisé dans HomeScreen et FullScreenMapScreen, pas ici
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';
import { AnimatedSplashScreen } from './src/components/AnimatedSplashScreen';

// Empêche la fermeture automatique de l'écran de splash natif
SplashScreen.preventAutoHideAsync().catch(() => { });
// Importe les nouveaux écrans
import ProfileScreen from './src/screens/ProfileScreen';
import FAQScreen from './src/screens/FAQScreen';
import BloodRequestStatus from './src/screens/BloodRequestStatus';
import HomeScreen from './src/screens/HomeScreen'; // Import HomeScreen
import DonorAlertsScreen from './src/screens/DonorAlertsScreen';
import InboxScreen from './src/screens/InboxScreen';
import CreateBloodRequest from './src/screens/CreateBloodRequest';
import GuideScreen from './src/screens/GuideScreen';
import ChatScreen from './src/screens/ChatScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import FullScreenMapScreen from './src/screens/FullScreenMapScreen';
import SearchDonorsScreen from './src/screens/SearchDonorsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import EligibilityQuizScreen from './src/screens/EligibilityQuizScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import { registerDonor } from './src/api/authService';
import { useNotifications } from './src/hooks/useNotifications';
import { NotificationProvider } from './src/context/NotificationContext';
import { auth, db } from './src/api/firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot, collection, query, where, limit } from 'firebase/firestore';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';

// Define COLORS here or import from a central file
const DEFAULT_COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC'
};

// Note: J'adapte ici le composant pour qu'il serve de Routeur principal
function AppContent() {
  const { colors, theme, t } = useSettings();
  // 1. Ajoute un état pour gérer l'écran actuel
  const [currentScreen, setCurrentScreen] = useState('HOME');
  const [currentRegistrationData, setCurrentRegistrationData] = useState<any>(null);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [selectedChat, setSelectedChat] = useState<{id: string, name: string, otherId: string} | null>(null);
  const [location, setLocation]         = useState<Location.LocationObject | null>(null);
  const [userData, setUserData]         = useState<{ fullName: string; bloodType: string; eligible?: boolean }>({ fullName: 'Utilisateur', bloodType: '?' });
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [loadingInitialData, setLoadingInitialData] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isSplashAnimationComplete, setIsSplashAnimationComplete] = useState(false);

  // Timeout de sécurité : si loadingInitialData reste true trop longtemps, on force la suite
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingInitialData(false);
    }, 2000); // 2 secondes max (évite le blocage prolongé si Firebase est lent)
    return () => clearTimeout(timer);
  }, []);

  // Initialisation des notifications
  useNotifications(userLoggedIn);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setUserLoggedIn(true);
        const userDocRef = doc(db, "users", user.uid);
        const unsubscribeUserData = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) setUserData(docSnap.data() as any);
          setLoadingInitialData(false);
        }, (error) => { console.error("Error fetching user data:", error); setLoadingInitialData(false); });
        return () => unsubscribeUserData();
      } else {
        setUserLoggedIn(false);
        // Vérifier si c'est le premier lancement
        const hasSeen = await AsyncStorage.getItem('@hasSeenOnboarding');
        if (!hasSeen) {
          setShowOnboarding(true);
        }
        setUserData({ fullName: 'Utilisateur', bloodType: '?' });
        setLoadingInitialData(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Location permission and fetch
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  // Placeholder for logout logic
  const handleLogout = () => {
    signOut(auth).then(() => {
      setCurrentScreen('LOGIN');
    }).catch((error) => {
      console.error("Error signing out:", error);
      Alert.alert("Erreur", "Impossible de se déconnecter.");
    });
  };

  // Supprimer le bloc if (loadingInitialData) avec l'ActivityIndicator
  // L'application se chargera en arrière-plan pendant que AnimatedSplashScreen est affiché.

  // 2. Logique de rendu des écrans
  const renderScreen = () => {
    switch (currentScreen) {
      case 'HOME':
        return <HomeScreen eligible={userData.eligible !== false} onNavigate={(screen: string, id?: string) => { if(id) setSelectedRequestId(id); setCurrentScreen(screen); }} />;
      case 'ALERTS':
        return <DonorAlertsScreen onNavigateToStatus={(id) => { setSelectedRequestId(id); setCurrentScreen('STATUS'); }} onNavigateToChat={(id, otherId, name) => { setSelectedChat({ id, name, otherId }); setCurrentScreen('CHAT'); }} />;
      case 'CREATE':
        return <CreateBloodRequest onBack={() => setCurrentScreen('HOME')} onBroadcast={(id) => { setSelectedRequestId(id); setCurrentScreen('STATUS'); }} onOpenMenu={() => { }} />;
      case 'INBOX':
        return <InboxScreen onOpenChat={(id, otherId, name) => { setSelectedChat({ id, name, otherId }); setCurrentScreen('CHAT'); }} />;
      case 'PROFILE':
        return <ProfileScreen onOpenFAQ={() => setCurrentScreen('FAQ')} onLogout={handleLogout} />;
      case 'FAQ':
        return <FAQScreen onBack={() => setCurrentScreen('PROFILE')} onOpenChat={() => {}} />;
      case 'GUIDE':
        return <GuideScreen onBack={() => setCurrentScreen('HOME')} />;
      case 'STATUS':
        return <BloodRequestStatus requestId={selectedRequestId} onBack={() => setCurrentScreen('HOME')} onNavigateToChat={(id, otherId, name) => { setSelectedChat({ id, name, otherId }); setCurrentScreen('CHAT'); }} />;
      case 'CHAT':
        return <ChatScreen chatId={selectedChat?.id || ''} otherUserName={selectedChat?.name} otherUserId={selectedChat?.otherId} onBack={() => setCurrentScreen('INBOX')} />;
      case 'MAP':
        return <FullScreenMapScreen onBack={() => setCurrentScreen('HOME')} />;
      case 'SEARCH_DONORS':
        return <SearchDonorsScreen onBack={() => setCurrentScreen('HOME')} onNavigateToChat={(chatId, otherId, name) => { setSelectedChat({ id: chatId, name, otherId }); setCurrentScreen('CHAT'); }} />;
      case 'HISTORY':
        return <HistoryScreen onBack={() => setCurrentScreen('HOME')} onNavigate={(screen: string, id: string) => { if(id) setSelectedRequestId(id); setCurrentScreen(screen); }} />;
      default:
        return <HomeScreen eligible={userData.eligible !== false} onNavigate={(screen: string) => setCurrentScreen(screen)} />;
    }
  };

  const renderMainContent = () => {
    if (showOnboarding && !userLoggedIn) {
      SplashScreen.hideAsync().catch(() => {});
      return <OnboardingScreen onFinish={() => setShowOnboarding(false)} />;
    }

    if (!userLoggedIn) {
      if (currentScreen === 'REGISTER') {
        return <RegisterScreen onNext={(data) => { setCurrentRegistrationData(data); setCurrentScreen('ELIGIBILITY'); }} onBack={() => setCurrentScreen('LOGIN')} />;
      }
      if (currentScreen === 'ELIGIBILITY') {
        return (
          <EligibilityQuizScreen 
            onComplete={async (isEligible) => {
              if (currentRegistrationData) {
                const res = await registerDonor(
                  currentRegistrationData.email,
                  currentRegistrationData.password,
                  currentRegistrationData.name,
                  currentRegistrationData.bloodType,
                  currentRegistrationData.phone,
                  isEligible
                );
                if (res.success) {
                  setCurrentScreen('HOME');
                } else {
                  Alert.alert("Erreur", res.error);
                  setCurrentScreen('REGISTER');
                }
              } else {
                setCurrentScreen('HOME');
              }
            }}
            onBack={() => setCurrentScreen('REGISTER')}
          />
        );
      }
      if (currentScreen === 'FORGOT_PASSWORD') {
        return <ForgotPasswordScreen onBack={() => setCurrentScreen('LOGIN')} />;
      }
      return <LoginScreen onLogin={() => setCurrentScreen('HOME')} onGoToRegister={() => setCurrentScreen('REGISTER')} onGoToForgotPassword={() => setCurrentScreen('FORGOT_PASSWORD')} />;
    }

    const hideTabBar = ['CHAT', 'STATUS', 'FAQ', 'MAP', 'GUIDE', 'SEARCH_DONORS', 'HISTORY'].includes(currentScreen);
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>{renderScreen()}</View>
        {!hideTabBar && (
          <View style={[styles.tabBar, { backgroundColor: colors.cardBg, borderTopColor: colors.border }]}>
            <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentScreen('HOME')}>
              <Icon name="home-variant" size={28} color={currentScreen === 'HOME' ? colors.primary : colors.muted} />
              <Text style={[styles.tabLabel, { color: colors.muted }, currentScreen === 'HOME' && { color: colors.primary }]}>{t('home')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentScreen('ALERTS')}>
              <Icon name="bell-outline" size={28} color={currentScreen === 'ALERTS' ? colors.primary : colors.muted} />
              <Text style={[styles.tabLabel, { color: colors.muted }, currentScreen === 'ALERTS' && { color: colors.primary }]}>{t('alerts')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sosTabItem} onPress={() => setCurrentScreen('CREATE')}>
              <View style={[styles.sosButton, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
                <Icon name="plus" size={32} color="white" />
              </View>
              <Text style={[styles.tabLabel, { marginTop: 4, color: colors.primary, fontWeight: 'bold' }]}>{t('sos')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentScreen('INBOX')}>
              <Icon name="message-text-outline" size={28} color={currentScreen === 'INBOX' ? colors.primary : colors.muted} />
              <Text style={[styles.tabLabel, { color: colors.muted }, currentScreen === 'INBOX' && { color: colors.primary }]}>{t('messages')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabItem} onPress={() => setCurrentScreen('PROFILE')}>
              <Icon name="account-outline" size={28} color={currentScreen === 'PROFILE' ? colors.primary : colors.muted} />
              <Text style={[styles.tabLabel, { color: colors.muted }, currentScreen === 'PROFILE' && { color: colors.primary }]}>{t('profile')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <NotificationProvider>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar barStyle={theme === 'dark' ? "light-content" : "dark-content"} />
        
        {renderMainContent()}

      {/* Affiche le splash screen animé par-dessus tout jusqu'à ce que l'animation se termine */}
      {!isSplashAnimationComplete && (
        <AnimatedSplashScreen
          isAppReady={!loadingInitialData}
          onAnimationComplete={() => setIsSplashAnimationComplete(true)}
        />
      )}
      </View>
    </NotificationProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    height: 85,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingBottom: 20,
    paddingHorizontal: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30, // Pour faire ressortir le bouton SOS
  },
  sosButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: DEFAULT_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: DEFAULT_COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabLabel: {
    fontSize: 10,
    color: DEFAULT_COLORS.muted,
    marginTop: 4,
    fontWeight: '600',
  },
});