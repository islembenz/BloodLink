import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');

// Palette Premium
const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#457B9D'
};

const HomeScreen: React.FC<{ onNavigate?: (s: string) => void, eligible?: boolean }> = ({ onNavigate, eligible = true }) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Bandeau de non-éligibilité */}
        {!eligible && (
          <View style={styles.ineligibleBanner}>
            <View style={styles.bannerIcon}>
              <Icon name="alert-circle" size={20} color="white" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Mode Réception Uniquement</Text>
              <Text style={styles.bannerSub}>Vous ne pouvez pas donner de sang pour le moment, mais vous pouvez toujours diffuser des demandes.</Text>
            </View>
          </View>
        )}

        {/* Header Premium */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View>
            <Text style={styles.greeting}>Bonjour, Héros 🩸</Text>
            <Text style={styles.subGreeting}>Prêt à sauver une vie aujourd'hui ?</Text>
          </View>
          <TouchableOpacity style={styles.profileAvatar} onPress={() => onNavigate?.('PROFILE')}>
            <View style={styles.avatarInner}>
              <Icon name="account" size={28} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Hero Blood Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroInfo}>
            <Text style={styles.heroLabel}>VOTRE GROUPE</Text>
            <Text style={styles.bloodType}>O+</Text>
            <View style={styles.eligibilityBadge}>
              <Text style={styles.eligibilityText}>Éligible au don</Text>
            </View>
          </View>
          <View style={styles.heroVisual}>
            <Icon name="water" size={80} color="rgba(255,255,255,0.2)" style={styles.waterIcon} />
          </View>
        </View>

        {/* Nearby Centers Map Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Centres de don</Text>
          <TouchableOpacity><Text style={styles.seeAll}>Voir tout</Text></TouchableOpacity>
        </View>

        <View style={styles.mapContainer}>
          {location ? (
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              <Marker coordinate={{ latitude: location.coords.latitude + 0.005, longitude: location.coords.longitude + 0.005 }}>
                <View style={styles.customMarker}>
                  <Icon name="hospital-marker" size={24} color="white" />
                </View>
              </Marker>
            </MapView>
          ) : (
            <View style={styles.mapPlaceholder}><Text style={styles.mutedText}>Chargement de la carte...</Text></View>
          )}
        </View>

        {/* Quick Actions Grid */}
        <Text style={styles.sectionTitle}>Actions Rapides</Text>
        <View style={styles.actionGrid}>
          {[
            { id: 'CREATE', label: 'Demander', icon: 'plus-circle-outline', col: '#E63946' },
            { id: 'FIND', label: 'Trouver', icon: 'map-search-outline', col: '#457B9D' },
            { id: 'APPT', label: 'RDV', icon: 'calendar-check-outline', col: '#1D3557' },
            { id: 'HIST', label: 'Historique', icon: 'history', col: '#10B981' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.actionCard}
              onPress={() => {
                if (item.id === 'CREATE') onNavigate?.('CREATE');
                else if (item.id === 'HIST') onNavigate?.('HISTORY');
                else Alert.alert("Bientôt disponible", "Cette fonctionnalité arrive bientôt !");
              }}
            >
              <View style={[styles.iconWrapper, { backgroundColor: item.col + '15' }]}>
                <Icon name={item.icon} size={26} color={item.col} />
              </View>
              <Text style={styles.actionLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Urgent Campaign */}
        <Text style={styles.sectionTitle}>Campagnes Urgentes</Text>
        <TouchableOpacity style={styles.campaignCard}>
          <View style={styles.campaignIcon}>
            <Icon name="alert-decagram" size={30} color={COLORS.primary} />
          </View>
          <View style={styles.campaignDetails}>
            <Text style={styles.campaignTitle}>Hôpital Charles Nicolle</Text>
            <Text style={styles.campaignSub}>Besoin critique de groupe O-</Text>
          </View>
          <Icon name="chevron-right" size={24} color={COLORS.muted} />
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 140, paddingTop: 10 },

  ineligibleBanner: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3
  },
  bannerIcon: { marginRight: 12, backgroundColor: 'rgba(255,255,255,0.2)', padding: 6, borderRadius: 10 },
  bannerTitle: { color: 'white', fontSize: 14, fontWeight: '800' },
  bannerSub: { color: 'rgba(255,255,255,0.9)', fontSize: 11, marginTop: 2, lineHeight: 16 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: 10 },
  greeting: { fontSize: 20, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5 },
  subGreeting: { fontSize: 13, color: COLORS.muted, marginTop: 2, fontWeight: '500' },
  profileAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'white', padding: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 },
  avatarInner: { flex: 1, borderRadius: 12, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center' },

  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 26,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 6,
    marginBottom: 24
  },
  heroLabel: { color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  bloodType: { color: 'white', fontSize: 48, fontWeight: '900', marginVertical: 2 },
  eligibilityBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  eligibilityText: { color: 'white', fontWeight: '700', fontSize: 11 },
  heroVisual: { justifyContent: 'center' },
  waterIcon: { position: 'absolute', right: -25, top: -10 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.secondary },
  seeAll: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },

  mapContainer: { height: 160, borderRadius: 22, overflow: 'hidden', marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  map: { flex: 1 },
  mapPlaceholder: { flex: 1, backgroundColor: '#EDF2F7', justifyContent: 'center', alignItems: 'center' },
  customMarker: { backgroundColor: COLORS.primary, padding: 8, borderRadius: 12, borderWidth: 3, borderColor: 'white', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  mutedText: { color: COLORS.muted, fontWeight: '600' },

  actionGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  actionCard: { width: '22%', alignItems: 'center' },
  iconWrapper: { width: '100%', aspectRatio: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  actionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.secondary },

  campaignCard: { backgroundColor: 'white', borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  campaignIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  campaignDetails: { flex: 1 },
  campaignTitle: { fontSize: 15, fontWeight: '800', color: COLORS.secondary },
  campaignSub: { fontSize: 12, color: COLORS.muted, marginTop: 2, fontWeight: '500' }
});

export default HomeScreen;
