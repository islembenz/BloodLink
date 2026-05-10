import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Droplet,
  Calendar,
  MapPin,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  Heart,
  ArrowLeft
} from 'lucide-react-native';
import { auth, db } from '../api/firebaseConfig';
import { collection, query, where, onSnapshot, collectionGroup } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  success: '#10B981',
  warning: '#F59E0B',
};

const HistoryScreen: React.FC<{ onBack?: () => void, onNavigate?: (screen: string, requestId: string) => void }> = ({ onBack, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'DONS' | 'DEMANDES'>('DEMANDES');
  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [myDonations, setMyDonations] = useState<any[]>([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);

    // 1. Écouter mes demandes créées
    const qRequests = query(
      collection(db, 'bloodRequests'),
      where('requesterId', '==', user.uid)
    );

    const unsubRequests = onSnapshot(qRequests, (snap) => {
      const reqs = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'DEMANDE'
      })).sort((a: any, b: any) => b.createdAt?.seconds - a.createdAt?.seconds);
      setMyRequests(reqs);
      if (activeTab === 'DEMANDES') setLoading(false);
    });

    // 2. Écouter mes dons (acceptations)
    // Note: Pour faire simple ici, on pourrait écouter via collectionGroup si configuré
    // Dans ce MVP, on va filtrer ou avoir une collection séparée si nécessaire, 
    // mais restons sur une logique simple : écouter toutes les acceptations où je suis le donneur.
    const qDonations = query(
      collectionGroup(db, 'acceptances'),
      where('donorId', '==', user.uid)
    );

    const unsubDonations = onSnapshot(qDonations, (snap) => {
      const dons = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'DON'
      })).sort((a: any, b: any) => b.acceptedAt?.seconds - a.acceptedAt?.seconds);
      setMyDonations(dons);
      setLoading(false);
    });

    return () => {
      unsubRequests();
      unsubDonations();
    };
  }, []);

  const renderStatusBadge = (status: string) => {
    let config = { label: 'En cours', color: COLORS.warning, icon: <Clock size={12} color="white" /> };

    if (status === 'COMPLETED' || status === 'Validé') {
      config = { label: 'Terminé', color: COLORS.success, icon: <CheckCircle2 size={12} color="white" /> };
    } else if (status === 'CANCELLED') {
      config = { label: 'Annulé', color: COLORS.muted, icon: <AlertCircle size={12} color="white" /> };
    }

    return (
      <View style={[styles.statusBadge, { backgroundColor: config.color }]}>
        {config.icon}
        <Text style={styles.statusText}>{config.label}</Text>
      </View>
    );
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Date inconnue';
    const d = timestamp.toDate();
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const currentData = activeTab === 'DEMANDES' ? myRequests : myDonations;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <ArrowLeft size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mon Activité</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'DEMANDES' && styles.activeTab]}
          onPress={() => setActiveTab('DEMANDES')}
        >
          <Text style={[styles.tabText, activeTab === 'DEMANDES' && styles.activeTabText]}>Demandes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'DONS' && styles.activeTab]}
          onPress={() => setActiveTab('DONS')}
        >
          <Text style={[styles.tabText, activeTab === 'DONS' && styles.activeTabText]}>Dons</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {currentData.length === 0 ? (
            <View style={styles.emptyState}>
              <Activity size={60} color={COLORS.muted} opacity={0.3} />
              <Text style={styles.emptyTitle}>Aucun historique</Text>
              <Text style={styles.emptySub}>Vos futures activités apparaîtront ici.</Text>
            </View>
          ) : (
            currentData.map((item, index) => (
              <TouchableOpacity
                key={`${activeTab}-${item.id}-${index}`}
                style={styles.historyCard}
                onPress={() => activeTab === 'DEMANDES' && onNavigate?.('STATUS', item.id)}
                activeOpacity={activeTab === 'DEMANDES' ? 0.7 : 1}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.typeIconBox}>
                    {activeTab === 'DEMANDES' ? (
                      <AlertCircle size={22} color={COLORS.primary} />
                    ) : (
                      <Heart size={22} color={COLORS.success} />
                    )}
                  </View>
                  <View style={styles.titleInfo}>
                    <Text style={styles.cardTitle}>
                      {activeTab === 'DEMANDES'
                        ? (item.title || `Urgence ${item.bloodTypes?.join(', ') || item.bloodType}`)
                        : `Don ${item.bloodTypes?.join(', ') || item.bloodType || '?'}`}
                    </Text>
                    <View style={styles.dateRow}>
                      <Calendar size={12} color={COLORS.muted} />
                      <Text style={styles.dateText}>{formatDate(item.createdAt || item.acceptedAt)}</Text>
                    </View>
                  </View>
                  {renderStatusBadge(item.status)}
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.infoItem}>
                    <MapPin size={14} color={COLORS.muted} />
                    <Text style={styles.infoText}>{item.hospital || 'Lieu non spécifié'}</Text>
                  </View>
                  {item.notes ? (
                    <Text style={styles.notesText} numberOfLines={1}>"{item.notes}"</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, paddingTop: 20, marginBottom: 20, gap: 14 },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#E2E8F0', marginHorizontal: 25, borderRadius: 16, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  activeTab: { backgroundColor: 'white', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  activeTabText: { color: COLORS.primary },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 100 },
  historyCard: { backgroundColor: 'white', borderRadius: 24, padding: 20, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  typeIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  titleInfo: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '800', color: COLORS.primary },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  dateText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 6 },
  statusText: { color: 'white', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  cardBody: { borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  notesText: { fontSize: 13, color: COLORS.muted, fontStyle: 'italic', marginTop: 8 },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginTop: 16 },
  emptySub: { fontSize: 14, color: COLORS.muted, marginTop: 4, textAlign: 'center' }
});

export default HistoryScreen;
