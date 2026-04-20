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
  Alert,
  Platform,
  Modal,
  ActivityIndicator
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { auth, db } from '../api/firebaseConfig';
import { doc, onSnapshot, collection, query, where, limit, collectionGroup, getDoc } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC'
};

export default function HomeScreen({ eligible, onNavigate }: { eligible: boolean, onNavigate?: (screen: string, requestId?: string) => void }) {
  const [location, setLocation]         = useState<Location.LocationObject | null>(null);
  const [userData, setUserData]         = useState({ fullName: 'Utilisateur', bloodType: '?' });
  const [activeRequest, setActiveRequest] = useState<any>(null); // demande que j'ai créé
  const [activeDonation, setActiveDonation] = useState<any>(null); // don que j'ai accepté
  const [showIneligibilityBanner, setShowIneligibilityBanner] = useState(!eligible);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrValue, setQrValue] = useState('');

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data() as any);
        }
      }, (error) => console.log("Error fetching user:", error));

      return () => unsubscribe();
    }
  }, []);

  // Écouter les demandes actives de l'utilisateur (PENDING ou ACCEPTED)
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const q = query(
      collection(db, 'bloodRequests'),
      where('requesterId', '==', user.uid),
      where('status', 'in', ['PENDING', 'ACCEPTED']),
      limit(1)
    );
    const unsub = onSnapshot(q, snap => {
      if (!snap.empty) {
        const d = snap.docs[0];
        setActiveRequest({ id: d.id, ...d.data() });
      } else {
        setActiveRequest(null);
      }
    });
    return () => unsub();
  }, []);

  // Écouter si j'ai accepté un don récemment (engagement actif)
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const q = query(
      collectionGroup(db, 'acceptances'),
      where('donorId', '==', user.uid),
      limit(1)
    );
    const unsub = onSnapshot(q, async (snap) => {
      if (!snap.empty) {
        const acc = snap.docs[0];
        const reqId = acc.ref.parent.parent?.id;
        if (reqId) {
          const d = await getDoc(doc(db, 'bloodRequests', reqId));
          if (d.exists() && d.data().status === 'PENDING') {
            const data = { id: d.id, ...d.data() };
            setActiveDonation(data);
            setQrValue(JSON.stringify({ requestId: d.id, donorId: user.uid }));
          } else {
            setActiveDonation(null);
          }
        }
      } else {
        setActiveDonation(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        <View style={styles.topBar}>
          <View>
            <Text style={styles.welcomeText}>Bonjour,</Text>
            <Text style={styles.nameText}>{userData.fullName}</Text>
          </View>
          <View style={styles.bloodTypeBadge}>
            <Text style={styles.bloodTypeText}>{userData.bloodType}</Text>
          </View>
        </View>

        {!eligible && (
          <View style={styles.ineligibilityCard}>
            <Icon name="alert-circle" size={24} color="#E63946" />
            <View style={styles.ineligibilityTextContent}>
              <Text style={styles.ineligibilityTitle}>Mode Réception Uniquement</Text>
              <Text style={styles.ineligibilitySub}>Vous n'êtes pas éligible au don actuellement, mais vous pouvez toujours faire des demandes.</Text>
            </View>
          </View>
        )}

        {/* Bandeau Demande en cours */}
        {activeRequest && (
          <TouchableOpacity
            style={styles.activeBanner}
            onPress={() => onNavigate?.('STATUS', activeRequest.id)}
            activeOpacity={0.85}
          >
            <View style={styles.activeBannerDot} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>{activeRequest.title || 'Demande en cours'} 🩸</Text>
              <Text style={styles.activeBannerSub} numberOfLines={1}>
                {activeRequest.bloodTypes?.join(', ') || activeRequest.bloodType} • {activeRequest.hospital}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color="white" />
          </TouchableOpacity>
        )}

        {/* Bandeau Don engagé (Donneur) */}
        {activeDonation && (
          <TouchableOpacity
            style={[styles.activeBanner, { backgroundColor: COLORS.secondary }]}
            onPress={() => setShowQRModal(true)}
            activeOpacity={0.85}
          >
            <View style={[styles.activeBannerDot, { backgroundColor: COLORS.success }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>Engagement de Don 🤝</Text>
              <Text style={styles.activeBannerSub}>
                Donneur pour : {activeDonation.hospital} (Appuyez pour le QR)
              </Text>
            </View>
            <Icon name="qrcode" size={24} color="white" />
          </TouchableOpacity>
        )}

        <View style={styles.heroCard}>
          <View style={styles.heroTextContent}>
            <Text style={styles.heroTitle}>Besoin de sang ?</Text>
            <Text style={styles.heroSub}>Diffusez une demande d'urgence en un clic.</Text>
            <TouchableOpacity style={styles.heroBtn} onPress={() => onNavigate?.('CREATE')}>
              <Text style={styles.heroBtnText}>Lancer un SOS</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.heroIconBox}>
            <Icon name="hand-heart" size={60} color="white" />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Centres de don</Text>
          <TouchableOpacity onPress={() => onNavigate?.('MAP')}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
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

        <Text style={styles.sectionTitle}>Actions Rapides</Text>
        <View style={styles.actionGrid}>
          {[
            { id: 'CREATE', label: 'Demander', icon: 'plus-circle-outline', col: '#E63946' },
            { id: 'FIND',   label: 'Trouver',  icon: 'map-search-outline',   col: '#457B9D' },
            { id: 'HIST',   label: 'Historique', icon: 'history',         col: '#1D3557' },
            { id: 'INFO',   label: 'Infos',    icon: 'information-outline',   col: '#10B981' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.actionCard}
              onPress={() => {
                if (item.id === 'CREATE') onNavigate?.('CREATE');
                else if (item.id === 'HIST') onNavigate?.('HISTORY');
                else if (item.id === 'FIND') onNavigate?.('MAP');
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

      </ScrollView>

      {/* MODAL QR PASS DONNEUR */}
      <Modal visible={showQRModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.qrModalContent}>
            <View style={styles.modalHeader}>
               <Text style={styles.modalTitle}>Pass de Validation</Text>
               <TouchableOpacity onPress={() => setShowQRModal(false)}>
                 <Icon name="close" size={24} color={COLORS.secondary} />
               </TouchableOpacity>
            </View>
            
            <View style={styles.qrContainer}>
              <QRCode value={qrValue} size={200} color={COLORS.secondary} />
            </View>

            <Text style={styles.qrInstruction}>
              Faites scanner ce code par le demandeur après votre don pour valider l'action.
            </Text>

            <View style={styles.qrDetails}>
               <Text style={styles.qrDetailText}>📍 {activeDonation?.hospital}</Text>
               <Text style={styles.qrDetailText}>🩸 Besoin : {activeDonation?.bloodTypes?.join(', ')}</Text>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowQRModal(false)}>
               <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 120 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 30 },
  welcomeText: { fontSize: 16, color: COLORS.muted, fontWeight: '500' },
  nameText: { fontSize: 24, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5 },
  bloodTypeBadge: { width: 54, height: 54, borderRadius: 18, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  bloodTypeText: { color: 'white', fontSize: 18, fontWeight: '900' },
  ineligibilityCard: { flexDirection: 'row', backgroundColor: '#FEF2F2', padding: 16, borderRadius: 20, marginBottom: 25, alignItems: 'center', borderWidth: 1, borderColor: '#FEE2E2' },
  ineligibilityTextContent: { marginLeft: 12, flex: 1 },
  ineligibilityTitle: { fontSize: 14, fontWeight: '814', color: '#B91C1C' },
  ineligibilitySub: { fontSize: 12, color: '#DC2626', marginTop: 2 },
  heroCard: { backgroundColor: COLORS.secondary, borderRadius: 32, padding: 24, flexDirection: 'row', alignItems: 'center', marginBottom: 35, elevation: 8 },
  heroTextContent: { flex: 1 },
  heroTitle: { color: 'white', fontSize: 22, fontWeight: '900', marginBottom: 6 },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 20, lineHeight: 18 },
  heroBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, alignSelf: 'flex-start' },
  heroBtnText: { color: 'white', fontWeight: '800', fontSize: 13 },
  heroIconBox: { marginLeft: 10, opacity: 0.2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },
  seeAll: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  mapContainer: { height: 200, borderRadius: 32, overflow: 'hidden', marginBottom: 35, elevation: 4, backgroundColor: 'white' },
  map: { width: '100%', height: '100%' },
  mapPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  customMarker: { backgroundColor: COLORS.primary, padding: 8, borderRadius: 12, borderWidth: 2, borderColor: 'white' },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 15 },
  actionCard: { width: (width - 65) / 2, backgroundColor: 'white', borderRadius: 24, padding: 18, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  iconWrapper: { width: 54, height: 54, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  actionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.secondary },
  mutedText: { color: COLORS.muted },
  activeBanner:     { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 20, padding: 16, marginBottom: 20, gap: 12, elevation: 6, shadowColor: COLORS.primary, shadowOpacity: 0.35, shadowRadius: 12 },
  activeBannerDot:  { width: 10, height: 10, borderRadius: 5, backgroundColor: 'white', opacity: 0.8 },
  activeBannerTitle:{ color: 'white', fontWeight: '800', fontSize: 15 },
  activeBannerSub:  { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  qrModalContent: { backgroundColor: 'white', borderRadius: 32, padding: 24, width: '100%', alignItems: 'center' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 30 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
  qrContainer: { padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, elevation: 5, marginBottom: 25 },
  qrInstruction: { textAlign: 'center', color: COLORS.text, fontSize: 14, lineHeight: 20, marginBottom: 20 },
  qrDetails: { width: '100%', backgroundColor: COLORS.background, padding: 15, borderRadius: 16, marginBottom: 25 },
  qrDetailText: { fontSize: 13, color: COLORS.secondary, fontWeight: '700', marginBottom: 5 },
  closeBtn: { backgroundColor: COLORS.secondary, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14 },
  closeBtnText: { color: 'white', fontWeight: '800' },
});
