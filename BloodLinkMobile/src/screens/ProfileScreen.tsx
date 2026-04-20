import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  SafeAreaView,
  TextInput,
  Switch,
  Alert,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { 
  User, 
  Phone, 
  Droplet, 
  Mail,
  Lock,
  Bell,
  Camera,
  LogOut,
  ChevronRight,
  History,
} from 'lucide-react-native';
import { auth, db } from '../api/firebaseConfig';
import { doc, onSnapshot } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC',
  danger: '#EF4444'
};

export default function ProfileScreen({ onLogout, onGoToHistory }: { onLogout?: () => void, onGoToHistory?: () => void }) {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
        setLoading(false);
      }, (error) => {
        console.log("Error profile snapshot:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const confirmLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Se déconnecter", onPress: onLogout, style: "destructive" }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Premium */}
        <View style={styles.header}>
           <View style={styles.profileBox}>
              <View style={styles.imageWrapper}>
                 <View style={styles.placeholderImg}>
                    <User size={45} color={COLORS.muted} />
                 </View>
                 <TouchableOpacity style={styles.editImgBtn}>
                    <Camera size={16} color="white" />
                 </TouchableOpacity>
              </View>
              <Text style={styles.userName}>{userData?.fullName || 'Utilisateur'}</Text>
              <View style={styles.levelBadge}>
                 <Text style={styles.levelText}>🔥 NIVEAU 1 • SAUVEUR</Text>
              </View>
           </View>
        </View>

        <View style={styles.body}>
          
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLabel}>Dons</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLabel}>Sauvés</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>-</Text>
              <Text style={styles.statLabel}>Score</Text>
            </View>
          </View>

          <Text style={styles.sectionHeader}>Informations Personnelles</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
               <View style={[styles.iconBox, { backgroundColor: COLORS.primary + '15' }]}>
                  <Droplet size={20} color={COLORS.primary} />
               </View>
               <View style={styles.infoText}>
                  <Text style={styles.inputLabel}>Groupe Sanguin</Text>
                  <Text style={styles.inputValue}>{userData?.bloodType || '?'}</Text>
               </View>
            </View>

            <View style={styles.infoRow}>
               <View style={[styles.iconBox, { backgroundColor: COLORS.secondary + '15' }]}>
                  <Mail size={20} color={COLORS.secondary} />
               </View>
               <View style={styles.infoText}>
                  <Text style={styles.inputLabel}>Email</Text>
                  <Text style={styles.inputValue}>{userData?.email || 'N/A'}</Text>
               </View>
            </View>
          </View>

          <Text style={styles.sectionHeader}>Activités</Text>
          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.menuItem} onPress={onGoToHistory}>
               <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <History size={20} color={COLORS.secondary} />
               </View>
               <Text style={styles.menuLabel}>Historique des dons & demandes</Text>
               <ChevronRight size={18} color={COLORS.muted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionHeader}>Paramètres & Sécurité</Text>
          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.menuItem}>
               <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <Lock size={20} color={COLORS.secondary} />
               </View>
               <Text style={styles.menuLabel}>Changer le mot de passe</Text>
               <ChevronRight size={18} color={COLORS.muted} />
            </TouchableOpacity>

            <View style={[styles.menuItem, { borderBottomWidth: 0 }]}>
               <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <Bell size={20} color={COLORS.secondary} />
               </View>
               <Text style={styles.menuLabel}>Notifications Push</Text>
               <Switch 
                  value={isNotificationsEnabled} 
                  onValueChange={setIsNotificationsEnabled}
                  trackColor={{ false: "#E2E8F0", true: COLORS.primary }}
                  thumbColor="white"
               />
            </View>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
            <LogOut size={20} color={COLORS.danger} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 140 },
  header: { backgroundColor: COLORS.secondary, height: 240, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, alignItems: 'center', justifyContent: 'center', paddingTop: 20 },
  profileBox: { alignItems: 'center' },
  imageWrapper: { position: 'relative', marginBottom: 16 },
  placeholderImg: { width: 100, height: 100, borderRadius: 34, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20 },
  editImgBtn: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.primary, width: 34, height: 34, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.secondary },
  userName: { color: 'white', fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  levelBadge: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 100, marginTop: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  levelText: { color: 'white', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  body: { padding: 24, marginTop: -40 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  statCard: { width: (width - 64) / 3, backgroundColor: 'white', padding: 16, borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 4 },
  statNum: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
  statLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  sectionHeader: { fontSize: 13, fontWeight: '800', color: COLORS.muted, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
  infoCard: { backgroundColor: 'white', borderRadius: 28, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 20, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  infoText: { marginLeft: 16, flex: 1 },
  inputLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '700', marginBottom: 2 },
  inputValue: { fontSize: 16, color: COLORS.secondary, fontWeight: '800' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuLabel: { flex: 1, marginLeft: 16, fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 20, borderRadius: 20, marginTop: 10, borderWidth: 2, borderColor: COLORS.danger + '20' },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 16, marginLeft: 10 }
});