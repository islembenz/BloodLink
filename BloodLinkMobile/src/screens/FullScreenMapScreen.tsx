import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
};

// Sample donation centers — replace with real data later
const DONATION_CENTERS = [
  { id: '1', name: 'Centre de Transfusion Sanguine', offset: { lat: 0.005, lng: 0.005 } },
  { id: '2', name: 'Hôpital Central - Don du Sang', offset: { lat: -0.008, lng: 0.003 } },
  { id: '3', name: 'Clinique El-Hayat', offset: { lat: 0.003, lng: -0.007 } },
  { id: '4', name: 'Centre Médical Universitaire', offset: { lat: -0.004, lng: -0.006 } },
];

interface FullScreenMapScreenProps {
  onBack: () => void;
}

export default function FullScreenMapScreen({ onBack }: FullScreenMapScreenProps) {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [selectedCenter, setSelectedCenter] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {location ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.04,
            longitudeDelta: 0.04,
          }}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {DONATION_CENTERS.map((center) => (
            <Marker
              key={center.id}
              coordinate={{
                latitude: location.coords.latitude + center.offset.lat,
                longitude: location.coords.longitude + center.offset.lng,
              }}
              onPress={() => setSelectedCenter(center.id === selectedCenter ? null : center.id)}
            >
              <View style={[
                styles.customMarker,
                selectedCenter === center.id && styles.selectedMarker,
              ]}>
                <Icon name="hospital-marker" size={22} color="white" />
              </View>
            </Marker>
          ))}
        </MapView>
      ) : (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement de la carte…</Text>
        </View>
      )}

      {/* ── Back Button ── */}
      <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.85}>
        <Icon name="arrow-left" size={22} color={COLORS.secondary} />
      </TouchableOpacity>

      {/* ── Title Pill ── */}
      <View style={styles.titlePill}>
        <Icon name="hospital-building" size={18} color={COLORS.primary} />
        <Text style={styles.titleText}>Centres de don</Text>
      </View>

      {/* ── Selected Center Card ── */}
      {selectedCenter && location && (
        <View style={styles.centerCard}>
          <View style={styles.centerCardIcon}>
            <Icon name="hospital-marker" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.centerCardContent}>
            <Text style={styles.centerCardName}>
              {DONATION_CENTERS.find(c => c.id === selectedCenter)?.name}
            </Text>
            <Text style={styles.centerCardSub}>Ouvert · 08:00 – 16:00</Text>
          </View>
          <TouchableOpacity style={styles.directionsBtn}>
            <Icon name="directions" size={20} color="white" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  map: {
    width: width,
    height: height,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.muted,
    fontWeight: '600',
  },

  // ── Back Button ──
  backButton: {
    position: 'absolute',
    top: 54,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  // ── Title Pill ──
  titlePill: {
    position: 'absolute',
    top: 56,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    gap: 8,
  },
  titleText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
  },

  // ── Markers ──
  customMarker: {
    backgroundColor: COLORS.primary,
    padding: 8,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: 'white',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  selectedMarker: {
    backgroundColor: COLORS.secondary,
    transform: [{ scale: 1.15 }],
    borderColor: COLORS.primary,
  },

  // ── Bottom Card ──
  centerCard: {
    position: 'absolute',
    bottom: 50,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  centerCardIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  centerCardContent: {
    flex: 1,
  },
  centerCardName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
    marginBottom: 3,
  },
  centerCardSub: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
  },
  directionsBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
