import React, { useState } from 'react';
import { 
  StatusBar, 
  StyleSheet, 
  useColorScheme, 
  View, 
  TouchableOpacity, 
  Text,
  Alert
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

// Écrans
import BloodRequestStatus    from './src/screens/BloodRequestStatus';
import CreateBloodRequest    from './src/screens/CreateBloodRequest';
import HomeScreen            from './src/screens/HomeScreen';
import ProfileScreen         from './src/screens/ProfileScreen';
import LoginScreen           from './src/screens/LoginScreen';
import RegisterScreen        from './src/screens/RegisterScreen';
import EligibilityQuizScreen from './src/screens/EligibilityQuizScreen';
import HistoryScreen         from './src/screens/HistoryScreen';
import FullScreenMapScreen   from './src/screens/FullScreenMapScreen';
import DonorAlertsScreen     from './src/screens/DonorAlertsScreen';
import ChatScreen            from './src/screens/ChatScreen';
import InboxScreen           from './src/screens/InboxScreen';

// API
import { registerDonor } from './src/api/authService';

const COLORS = {
  primary: '#E63946', secondary: '#1D3557',
  background: '#F8FAFC', muted: '#64748B', white: '#FFFFFF'
};

// ─── Onglets de la barre de navigation ────────────────────────────────────────
const TABS = [
  { screen: 'HOME',    icon: 'home',           label: 'Accueil' },
  { screen: 'ALERTS',  icon: 'bell-ring',       label: 'Alertes' },
  { screen: 'CREATE',  icon: 'plus-circle',     label: '',          isCentral: true },
  { screen: 'INBOX',   icon: 'message-text',    label: 'Messages' },
  { screen: 'PROFILE', icon: 'account',         label: 'Profil' },
];

const HIDDEN_NAV_SCREENS = ['STATUS', 'CHAT', 'HISTORY', 'MAP'];

function AppContent() {
  const isDarkMode = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  const [currentScreen, setCurrentScreen]  = useState('LOGIN');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEligible, setUserEligible]    = useState(true);
  const [tempRegData, setTempRegData]      = useState<any>(null);
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [chatState, setChatState] = useState<{ chatId: string; otherUserId: string; otherUserName: string; returnScreen: string } | null>(null);

  // Inscription
  const handleFinalizeRegister = async (eligible: boolean) => {
    if (!tempRegData) return;
    setUserEligible(eligible);
    const result = await registerDonor(tempRegData.email, tempRegData.password, tempRegData.name, tempRegData.bloodType);
    if (result.success) { setIsAuthenticated(true); setCurrentScreen('HOME'); }
    else { Alert.alert("Erreur", result.error); setCurrentScreen('REGISTER'); }
  };

  const openChat = (chatId: string, otherUserId: string, otherUserName: string, returnScreen: string) => {
    setChatState({ chatId, otherUserId, otherUserName, returnScreen });
    setCurrentScreen('CHAT');
  };

  const renderScreen = () => {
    if (!isAuthenticated) {
      switch (currentScreen) {
        case 'LOGIN':    return <LoginScreen onLogin={() => { setIsAuthenticated(true); setCurrentScreen('HOME'); }} onGoToRegister={() => setCurrentScreen('REGISTER')} />;
        case 'REGISTER': return <RegisterScreen onNext={(data) => { setTempRegData(data); setCurrentScreen('QUIZ'); }} onBack={() => setCurrentScreen('LOGIN')} />;
        case 'QUIZ':     return <EligibilityQuizScreen onComplete={handleFinalizeRegister} onBack={() => setCurrentScreen('REGISTER')} />;
      }
    }

    switch (currentScreen) {
      case 'HOME':    return <HomeScreen eligible={userEligible} onNavigate={(screen, requestId) => {
        if (screen === 'STATUS' && requestId) setActiveRequestId(requestId);
        setCurrentScreen(screen);
      }} />;
      case 'ALERTS':  return <DonorAlertsScreen onNavigateToChat={(id, uid, name) => openChat(id, uid, name, 'ALERTS')} onNavigateToStatus={(id) => { setActiveRequestId(id); setCurrentScreen('STATUS'); }} />;
      case 'CREATE':  return <CreateBloodRequest onBack={() => setCurrentScreen('HOME')} onBroadcast={(id: string) => { setActiveRequestId(id); setCurrentScreen('STATUS'); }} />;
      case 'STATUS':  return <BloodRequestStatus requestId={activeRequestId} onBack={() => setCurrentScreen('HOME')} onNavigateToChat={(id, uid, name) => openChat(id, uid, name, 'STATUS')} />;
      case 'HISTORY': return <HistoryScreen onBack={() => setCurrentScreen('HOME')} onNavigate={(screen, requestId) => { setActiveRequestId(requestId); setCurrentScreen(screen); }} />;
      case 'MAP':     return <FullScreenMapScreen onBack={() => setCurrentScreen('HOME')} />;
      case 'INBOX':   return <InboxScreen onOpenChat={(id, uid, name) => openChat(id, uid, name, 'INBOX')} />;
      case 'CHAT':    return chatState ? <ChatScreen chatId={chatState.chatId} otherUserName={chatState.otherUserName} onBack={() => setCurrentScreen(chatState.returnScreen)} /> : null;
      case 'PROFILE': return <ProfileScreen onLogout={() => { setIsAuthenticated(false); setCurrentScreen('LOGIN'); }} />;
      default:        return <HomeScreen eligible={userEligible} onNavigate={setCurrentScreen} />;
    }
  };

  const showNav = isAuthenticated && !HIDDEN_NAV_SCREENS.includes(currentScreen);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {renderScreen()}

      {showNav && (
        <View style={[styles.tabBarContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.tabBar}>
            {TABS.map(tab => {
              const isActive = currentScreen === tab.screen;
              if (tab.isCentral) {
                return (
                  <TouchableOpacity key={tab.screen} onPress={() => setCurrentScreen(tab.screen)} style={styles.centralTabItem} activeOpacity={0.85}>
                    <View style={styles.centralIconBg}>
                      <Icon name={tab.icon} size={30} color="white" />
                    </View>
                  </TouchableOpacity>
                );
              }
              return (
                <TouchableOpacity key={tab.screen} onPress={() => setCurrentScreen(tab.screen)} style={styles.tabItem} activeOpacity={0.7}>
                  <Icon name={tab.icon} size={22} color={isActive ? COLORS.primary : COLORS.muted} />
                  <Text style={[styles.tabLabel, isActive && styles.activeLabel]}>{tab.label}</Text>
                </TouchableOpacity>
              );
            })}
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

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: COLORS.background },
  tabBarContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 16 },
  tabBar:          { flexDirection: 'row', height: 68, backgroundColor: 'white', borderRadius: 32, alignItems: 'center', justifyContent: 'space-around', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 15, elevation: 10, borderWidth: 1, borderColor: '#F1F5F9' },
  tabItem:         { alignItems: 'center', justifyContent: 'center', flex: 1 },
  centralTabItem:  { alignItems: 'center', justifyContent: 'center', flex: 1, marginTop: -32 },
  centralIconBg:   { backgroundColor: COLORS.primary, width: 58, height: 58, borderRadius: 29, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.45, shadowRadius: 12, elevation: 10, borderWidth: 4, borderColor: 'white' },
  tabLabel:        { fontSize: 10, fontWeight: '700', color: COLORS.muted, marginTop: 3 },
  activeLabel:     { color: COLORS.primary },
});