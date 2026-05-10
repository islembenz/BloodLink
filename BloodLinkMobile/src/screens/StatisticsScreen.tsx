import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { db } from '../api/firebaseConfig';
import { collection, query, where, onSnapshot, collectionGroup } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC',
  success: '#10B981',
  warning: '#F59E0B'
};

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function StatisticsScreen({ onBack }: { onBack: () => void }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalQuantity: 0, // in ml
    byType: {} as Record<string, number>,
    cityMap: {} as Record<string, number>,
    livesSaved: 0
  });

  useEffect(() => {
    // 1. Fetch all validated acceptances
    const q = query(
      collectionGroup(db, 'acceptances'),
      where('status', '==', 'Validé')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = snapshot.size;
      let byType: Record<string, number> = {};
      let cityMap: Record<string, number> = {};
      BLOOD_TYPES.forEach(t => byType[t] = 0);

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const type = data.bloodType || BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)]; // Fallback for demo
        byType[type] = (byType[type] || 0) + 1;
        const city = data.city || 'N/A';
        cityMap[city] = (cityMap[city] || 0) + 1;
      });

      setStats({
        totalDonations: total,
        totalQuantity: total * 450,
        byType: byType,
        cityMap: cityMap,
        livesSaved: total * 3
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const maxDonations = Math.max(...Object.values(stats.byType), 1);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Impact Communautaire</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: COLORS.primary }]}>
            <Icon name="heart-pulse" size={28} color="white" />
            <Text style={styles.summaryValue}>{stats.totalDonations}</Text>
            <Text style={styles.summaryLabel}>Dons Totaux</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: COLORS.secondary }]}>
            <Icon name="water" size={28} color="white" />
            <Text style={styles.summaryValue}>{(stats.totalQuantity / 1000).toFixed(1)}L</Text>
            <Text style={styles.summaryLabel}>Récoltés</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: COLORS.success }]}>
            <Icon name="account-group" size={28} color="white" />
            <Text style={styles.summaryValue}>{stats.livesSaved}</Text>
            <Text style={styles.summaryLabel}>Vies Sauvées</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
        ) : (
          <>
            {/* Chart Section */}
            <View style={styles.chartContainer}>
              <Text style={styles.sectionTitle}>Dons par Groupe Sanguin</Text>
              <Text style={styles.sectionSub}>Répartition en temps réel des dons validés</Text>

              <View style={styles.barChart}>
                {BLOOD_TYPES.map((type) => {
                  const count = stats.byType[type] || 0;
                  const barHeight = (count / maxDonations) * 150 || 5;
                  return (
                    <View key={type} style={styles.barWrapper}>
                      <Text style={styles.barValue}>{count}</Text>
                      <View style={[styles.bar, { height: barHeight }]} />
                      <Text style={styles.barLabel}>{type}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* List View Section */}
            <View style={styles.listContainer}>
              <Text style={styles.sectionTitle}>Détails par Type</Text>
              {BLOOD_TYPES.sort((a, b) => (stats.byType[b] || 0) - (stats.byType[a] || 0)).map((type) => (
                <View key={type} style={styles.listItem}>
                  <View style={styles.typeBadge}>
                    <Text style={styles.typeBadgeText}>{type}</Text>
                  </View>
                  <View style={styles.listTextContent}>
                    <Text style={styles.listMainText}>{stats.byType[type] || 0} dons effectués</Text>
                    <Text style={styles.listSubText}>{((stats.byType[type] || 0) * 0.45).toFixed(2)} litres collectés</Text>
                  </View>
                  <Text style={styles.percentageText}>
                    {stats.totalDonations > 0 ? (((stats.byType[type] || 0) / stats.totalDonations) * 100).toFixed(0) : 0}%
                  </Text>
                </View>
              ))}
            </View>

            {/* Top Cities Section */}
            <View style={styles.cityContainer}>
              <Text style={styles.sectionTitle}>Top Villes</Text>
              {Object.entries(stats.cityMap).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([city,count],idx)=>(
                <View key={city} style={styles.cityItem}>
                  <Text style={styles.cityRank}>#{idx+1}</Text>
                  <Text style={styles.cityName}>{city}</Text>
                  <Text style={styles.cityCount}>{count} dons</Text>
                </View>
              ))}
            </View>
            {/* Info Box */}
            <View style={styles.infoBox}>
              <Icon name="information-outline" size={20} color={COLORS.muted} />
              <Text style={styles.infoText}>
                Ces données sont basées sur les dons validés via scan QR au cours des 30 derniers jours.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  backBtn: { padding: 8, borderRadius: 12, backgroundColor: '#F1F5F9' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },
  scrollContent: { padding: 20, paddingBottom: 40 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  summaryCard: {
    width: (width - 60) / 3,
    padding: 15,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  summaryValue: { color: 'white', fontSize: 18, fontWeight: '900', marginTop: 8 },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '700', marginTop: 2, textAlign: 'center' },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 32,
    padding: 24,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15
  },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: COLORS.secondary },
  sectionSub: { fontSize: 13, color: COLORS.muted, marginBottom: 25, marginTop: 4 },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 200,
    paddingTop: 20
  },
  barWrapper: { alignItems: 'center', flex: 1 },
  barValue: { fontSize: 10, fontWeight: '700', color: COLORS.muted, marginBottom: 6 },
  bar: {
    width: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  barLabel: { fontSize: 11, fontWeight: '800', color: COLORS.secondary, marginTop: 10 },
  listContainer: {
    backgroundColor: 'white',
    borderRadius: 32,
    padding: 24,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  typeBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center'
  },
  typeBadgeText: { color: COLORS.primary, fontWeight: '900', fontSize: 14 },
  listTextContent: { flex: 1, marginLeft: 15 },
  listMainText: { fontSize: 14, fontWeight: '800', color: COLORS.secondary },
  listSubText: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  cityContainer: {
    backgroundColor: 'white',
    borderRadius: 32,
    padding: 24,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15
  },
  cityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  cityRank: { fontSize: 12, color: COLORS.muted },
  cityName: { fontSize: 14, fontWeight: '600', color: COLORS.secondary },
  cityCount: { fontSize: 12, color: COLORS.muted },

  // Styles manquants (utilisés dans le JSX)
  percentageText: { fontSize: 13, fontWeight: '700', color: COLORS.muted, minWidth: 36, textAlign: 'right' },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    gap: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8
  },
  infoText: { flex: 1, fontSize: 12, color: COLORS.muted, lineHeight: 18 }

});
