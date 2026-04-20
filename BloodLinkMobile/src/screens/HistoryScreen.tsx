import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { 
  Droplet, 
  Calendar, 
  MapPin, 
  ChevronLeft, 
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  success: '#10B981',
  warning: '#F59E0B'
};

const DUMMY_DONATIONS = [
  { id: '1', place: 'Centre de Don Tunis', date: '12 Mars 2024', status: 'COMPLETED', amount: '450ml' },
  { id: '2', place: 'Hôpital Militaire', date: '05 Jan 2024', status: 'COMPLETED', amount: '450ml' },
  { id: '3', place: 'Clinique Pasteur', date: '20 Oct 2023', status: 'COMPLETED', amount: '400ml' },
];

const DUMMY_REQUESTS = [
  { id: 'R1', type: 'Urgent A+', date: '15 Avril 2024', status: 'PENDING', place: 'Hôpital Charles Nicolle' },
  { id: 'R2', type: 'Modéré B-', date: '02 Fév 2024', status: 'COMPLETED', place: 'Croissant Rouge' },
];

const HistoryScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'DONS' | 'DEMANDES'>('DONS');

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <View style={[styles.badge, { backgroundColor: COLORS.success + '15' }]}>
            <CheckCircle2 size={12} color={COLORS.success} />
            <Text style={[styles.badgeText, { color: COLORS.success }]}>Terminé</Text>
          </View>
        );
      case 'PENDING':
        return (
          <View style={[styles.badge, { backgroundColor: COLORS.warning + '15' }]}>
            <Clock size={12} color={COLORS.warning} />
            <Text style={[styles.badgeText, { color: COLORS.warning }]}>En cours</Text>
          </View>
        );
      default:
        return (
          <View style={[styles.badge, { backgroundColor: COLORS.muted + '15' }]}>
            <AlertCircle size={12} color={COLORS.muted} />
            <Text style={[styles.badgeText, { color: COLORS.muted }]}>Annulé</Text>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Historique d'activité</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabWrapper}>
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'DONS' && styles.activeTab]} 
            onPress={() => setActiveTab('DONS')}
          >
            <Text style={[styles.tabText, activeTab === 'DONS' && styles.activeTabText]}>Mes Dons</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'DEMANDES' && styles.activeTab]} 
            onPress={() => setActiveTab('DEMANDES')}
          >
            <Text style={[styles.tabText, activeTab === 'DEMANDES' && styles.activeTabText]}>Demandes</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {activeTab === 'DONS' ? (
          DUMMY_DONATIONS.map((item) => (
            <View key={item.id} style={styles.historyCard}>
              <View style={styles.cardIconBox}>
                <Droplet size={24} color={COLORS.primary} fill={COLORS.primary + '10'} />
              </View>
              <View style={styles.cardDetails}>
                <View style={styles.cardHeader}>
                  <Text style={styles.placeName}>{item.place}</Text>
                  {renderStatusBadge(item.status)}
                </View>
                <View style={styles.cardFooter}>
                  <View style={styles.infoItem}>
                    <Calendar size={14} color={COLORS.muted} />
                    <Text style={styles.infoText}>{item.date}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Activity size={14} color={COLORS.muted} />
                    <Text style={styles.infoText}>{item.amount}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        ) : (
          DUMMY_REQUESTS.map((item) => (
            <TouchableOpacity key={item.id} style={styles.historyCard}>
              <View style={[styles.cardIconBox, { backgroundColor: COLORS.secondary + '10' }]}>
                <AlertCircle size={24} color={COLORS.secondary} />
              </View>
              <View style={styles.cardDetails}>
                <View style={styles.cardHeader}>
                  <Text style={styles.placeName}>{item.type}</Text>
                  {renderStatusBadge(item.status)}
                </View>
                <View style={styles.cardFooter}>
                  <View style={styles.infoItem}>
                    <Calendar size={14} color={COLORS.muted} />
                    <Text style={styles.infoText}>{item.date}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <MapPin size={14} color={COLORS.muted} />
                    <Text style={styles.infoText} numberOfLines={1}>{item.place}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, marginBottom: 20 },
  backBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', elevation: 2 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },

  tabWrapper: { paddingHorizontal: 25, marginBottom: 24 },
  tabContainer: { flexDirection: 'row', backgroundColor: 'white', padding: 6, borderRadius: 18, elevation: 2 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 14 },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  activeTabText: { color: 'white' },

  scrollContent: { paddingHorizontal: 25, paddingBottom: 100 },
  historyCard: { backgroundColor: 'white', borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  cardIconBox: { width: 54, height: 54, borderRadius: 16, backgroundColor: COLORS.primary + '08', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardDetails: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  placeName: { fontSize: 15, fontWeight: '800', color: COLORS.secondary, flex: 1, marginRight: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  badgeText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  cardFooter: { flexDirection: 'row', gap: 16 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' }
});

export default HistoryScreen;
