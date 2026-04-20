import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

// ─── Props ────────────────────────────────────────────────────────────────────
interface HomeScreenProps {
  onNavigate?: (screen: string) => void;
  onOpenMenu?: () => void;
}

// ─── Component ───────────────────────────────────────────────────────────────
const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, onOpenMenu }) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission refusée. Impossible de vous localiser.');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={onOpenMenu} style={styles.menuButton}>
              <Icon name="menu" size={32} color="#1a1a1a" />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>Hello, Hero! 👋</Text>
              <Text style={styles.subGreeting}>Ready to save a life today?</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.profileAvatar} onPress={() => onNavigate?.('PROFILE')}>
            <Icon name="account" size={32} color="#ff4d4d" />
          </TouchableOpacity>
        </View>

        {/* Main Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>Blood Group</Text>
            <Icon name="water" size={24} color="#fff" />
          </View>
          <Text style={styles.bloodType}>O+</Text>
          <Text style={styles.eligibilityText}>Eligible to donate now</Text>
        </View>

        {/* Nearby Centers Map */}
        <Text style={styles.sectionTitle}>Centres à proximité</Text>
        <View style={styles.mapContainer}>
          {location ? (
            <MapView
              style={styles.map}
              showsUserLocation={true}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              <Marker
                coordinate={{
                  latitude: location.coords.latitude + 0.008,
                  longitude: location.coords.longitude + 0.008
                }}
                title="Unité Mobile"
                description="Ferme à 18h00"
              />
              <Marker
                coordinate={{
                  latitude: location.coords.latitude - 0.012,
                  longitude: location.coords.longitude + 0.005
                }}
                title="Centre de Don"
                description="Ouvert 24/7"
              />
            </MapView>
          ) : (
            <View style={styles.mapLoading}>
              <Text style={{ color: '#666' }}>
                {errorMsg ? errorMsg : "Recherche de votre position..."}
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#ffe5e5' }]}>
              <Icon name="hospital-building" size={28} color="#ff4d4d" />
            </View>
            <Text style={styles.actionText}>Find Center</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#e5f0ff' }]}>
              <Icon name="calendar-clock" size={28} color="#4d94ff" />
            </View>
            <Text style={styles.actionText}>Appointments</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => onNavigate?.('CREATE')}>
            <View style={[styles.iconContainer, { backgroundColor: '#e5ffe5' }]}>
              <Icon name="hand-heart" size={28} color="#4dff4d" />
            </View>
            <Text style={styles.actionText}>Requests</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#fff0e5' }]}>
              <Icon name="text-box-search-outline" size={28} color="#ffa64d" />
            </View>
            <Text style={styles.actionText}>Eligibility</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Campaigns */}
        <Text style={styles.sectionTitle}>Urgent Campaigns</Text>
        <TouchableOpacity style={styles.campaignCard}>
          <View style={styles.campaignLeft}>
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentText}>URGENT</Text>
            </View>
            <Text style={styles.campaignTitle}>City General Hospital</Text>
            <Text style={styles.campaignSubtitle}>Needs O- and A- blood types urgently.</Text>
          </View>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 16,
    padding: 4,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: 0.5,
  },
  subGreeting: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  profileAvatar: {
    width: 50,
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusCard: {
    backgroundColor: '#ff4d4d',
    borderRadius: 24,
    padding: 24,
    marginBottom: 30,
    shadowColor: '#ff4d4d',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  bloodType: {
    color: '#fff',
    fontSize: 56,
    fontWeight: '900',
    marginTop: 10,
    marginBottom: 5,
  },
  eligibilityText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.9,
  },
  mapContainer: {
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    backgroundColor: '#fff',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  campaignCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  campaignLeft: {
    flex: 1,
  },
  urgentBadge: {
    backgroundColor: '#ff4d4d',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  urgentText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  campaignTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  campaignSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default HomeScreen;
