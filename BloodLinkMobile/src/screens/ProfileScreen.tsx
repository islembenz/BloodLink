import React, { useState } from 'react';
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
  Alert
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
  Award,
  Heart
} from 'lucide-react-native';

const PRIMARY_RED = '#dc2626';
const SECONDARY_RED = '#fef2f2';

export function ProfileScreen() {
  const [email, setEmail] = useState('pierre.dupont@email.com');
  const [phone, setPhone] = useState('+216 22 123 456');
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={PRIMARY_RED} />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header avec Niveau à côté du profil */}
        <View style={styles.header}>
          <View style={styles.profileHeaderRow}>
            <View style={styles.profileImageContainer}>
              <View style={styles.profileImagePlaceholder}>
                <User size={50} color="#cbd5e1" />
              </View>
              <TouchableOpacity style={styles.cameraButton}>
                <Camera size={14} color="white" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.headerInfo}>
              <Text style={styles.userNameText}>Pierre Dupont</Text>
              <View style={styles.levelBadgeHeader}>
                <Text style={styles.levelTextHeader}>🔥 Niveau 3</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          
          {/* MES INFORMATIONS */}
          <Text style={styles.sectionTitle}>Mes Informations</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}><User size={18} color={PRIMARY_RED} /></View>
              <View style={styles.infoDetails}><Text style={styles.infoKey}>Nom & Prénom</Text><Text style={styles.infoValue}>Pierre Dupont</Text></View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}><Droplet size={18} color={PRIMARY_RED} /></View>
              <View style={styles.infoDetails}><Text style={styles.infoKey}>Groupe Sanguin</Text><Text style={styles.infoValue}>A+</Text></View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}><Mail size={18} color={PRIMARY_RED} /></View>
              <View style={styles.infoDetails}><Text style={styles.infoKey}>Email</Text><TextInput style={styles.input} value={email} onChangeText={setEmail} /></View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}><Phone size={18} color={PRIMARY_RED} /></View>
              <View style={styles.infoDetails}><Text style={styles.infoKey}>Téléphone</Text><TextInput style={styles.input} value={phone} onChangeText={setPhone} /></View>
            </View>
            <TouchableOpacity style={styles.changePasswordRow}>
              <View style={styles.iconCircle}><Lock size={18} color={PRIMARY_RED} /></View>
              <Text style={styles.changePasswordText}>Changer mon mot de passe</Text>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* HISTORIQUE */}
          <Text style={styles.sectionTitle}>Historique</Text>
          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.historyRow}>
              <Award size={20} color={PRIMARY_RED} /><Text style={styles.historyText}>Mes dons effectués</Text><ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.historyRow}>
              <Heart size={20} color={PRIMARY_RED} /><Text style={styles.historyText}>Dons reçus</Text><ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.historyRow, { borderBottomWidth: 0 }]}>
              <History size={20} color={PRIMARY_RED} /><Text style={styles.historyText}>Mes activités</Text><ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* MES NIVEAUX (Badges discrets) */}
          <Text style={styles.sectionTitle}>Mes Récompenses</Text>
          <View style={styles.badgeRowContainer}>
             {['🥇', '🥈', '🥉', '🏅'].map((emoji, index) => (
               <View key={index} style={styles.badgeItem}>
                 <View style={styles.badgeCircle}><Text style={{fontSize: 20}}>{emoji}</Text></View>
               </View>
             ))}
          </View>

          {/* NOTIFICATIONS */}
          <Text style={styles.sectionTitle}>Réglages</Text>
          <View style={styles.infoCard}>
            <View style={styles.notificationRow}>
              <Bell size={20} color={PRIMARY_RED} />
              <Text style={styles.notificationText}>Notifications</Text>
              <Switch value={isNotificationsEnabled} onValueChange={setIsNotificationsEnabled} trackColor={{ false: "#cbd5e1", true: PRIMARY_RED }} />
            </View>
          </View>

          {/* DECONNEXION */}
          <TouchableOpacity style={styles.logoutButton} onPress={() => Alert.alert("Déconnexion")}>
            <LogOut size={20} color="white" />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
          
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PRIMARY_RED },
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { 
    backgroundColor: PRIMARY_RED, 
    paddingBottom: 40, 
    paddingTop: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40
  },
  profileHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  profileImageContainer: { position: 'relative' },
  profileImagePlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' },
  cameraButton: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#1e293b', padding: 6, borderRadius: 12, borderWidth: 2, borderColor: PRIMARY_RED },
  headerInfo: { marginLeft: 20 },
  userNameText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  levelBadgeHeader: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 5, alignSelf: 'flex-start' },
  levelTextHeader: { color: 'white', fontWeight: 'bold', fontSize: 12 },

  content: { padding: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#64748B', marginBottom: 12, marginTop: 15, textTransform: 'uppercase' },
  infoCard: { backgroundColor: 'white', padding: 15, borderRadius: 20, marginBottom: 15, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC', paddingBottom: 8 },
  iconCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: SECONDARY_RED, justifyContent: 'center', alignItems: 'center' },
  infoDetails: { marginLeft: 12, flex: 1 },
  infoKey: { fontSize: 10, color: '#94A3B8' },
  infoValue: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  input: { fontSize: 14, fontWeight: '700', color: PRIMARY_RED, padding: 0 },

  changePasswordRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  changePasswordText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#1E293B' },

  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  historyText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '600', color: '#1E293B' },

  badgeRowContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  badgeItem: { alignItems: 'center' },
  badgeCircle: { width: 55, height: 55, borderRadius: 27.5, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },

  notificationRow: { flexDirection: 'row', alignItems: 'center' },
  notificationText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '700', color: '#1E293B' },

  logoutButton: { flexDirection: 'row', backgroundColor: PRIMARY_RED, padding: 16, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 20, marginBottom: 30 },
  logoutText: { color: 'white', fontSize: 16, fontWeight: '800', marginLeft: 10 }
});