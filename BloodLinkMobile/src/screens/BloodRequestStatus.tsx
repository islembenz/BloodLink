import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Alert,
  StatusBar,
  Platform,
  StyleSheet,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { db, auth } from '../api/firebaseConfig';
import { doc, onSnapshot, collection, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Linking } from 'react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  accent: '#A8DADC',
  background: '#F1F5F9',
  white: '#FFFFFF',
  status: { pending: '#F59E0B', accepted: '#10B981', completed: '#3B82F6', error: '#EF4444' },
  text: { dark: '#0F172A', muted: '#64748B' }
};

const STATUS = { PENDING: 'PENDING', ACCEPTED: 'ACCEPTED', COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED' };

const BloodRequestStatus = ({ onBack, onOpenMenu, requestId, onNavigateToChat }: { onBack: () => void, onOpenMenu?: () => void, requestId?: string | null, onNavigateToChat?: (chatId: string, otherUserId: string, name: string) => void }) => {
  const [status, setStatus]           = useState(STATUS.PENDING);
  const [requestData, setRequestData] = useState<any>(null);
  const [donors, setDonors]           = useState<any[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideY    = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ─── Écoute temps réel du document Firestore ───────────────────────────────
  useEffect(() => {
    if (!requestId) return;

    const unsubscribe = onSnapshot(doc(db, 'bloodRequests', requestId), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setRequestData(data);
        setStatus(data.status || STATUS.PENDING);
      }
    });

    return () => unsubscribe();
  }, [requestId]);
  // Écoute des donneurs qui ont accepté
  useEffect(() => {
    if (!requestId) return;
    const unsub = onSnapshot(
      collection(db, 'bloodRequests', requestId, 'acceptances'),
      snap => setDonors(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
    return () => unsub();
  }, [requestId]);
  // ──────────────────────────────────────────────────────────────────────────

  const contactDonor = (donor: any) => {
    const user = auth.currentUser;
    if (!user) return;
    Alert.alert(
      `Contacter ${donor.donorName}`,
      'Choisissez un moyen de contact :',
      [
        {
          text: '💬 WhatsApp',
          onPress: () => {
            const phone = (donor.phone || '').replace(/\s/g, '');
            const msg = `Bonjour, je vous contacte via BloodLink concernant votre don de sang.`;
            Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`);
          }
        },
        {
          text: '📱 Chat Interne',
          onPress: () => {
            const chatId = `${requestId}_${donor.donorId}`;
            onNavigateToChat?.(chatId, donor.donorId, donor.donorName);
          }
        },
        { text: 'Annuler', style: 'cancel' }
      ]
    );
  };

  useEffect(() => {
    // Séquence d'entrée
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideY, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true })
    ]).start();

    // Pulse organique si en attente
    if (status === STATUS.PENDING) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 1500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true })
        ])
      ).start();
    }
  }, [status]);

  const handleCancel = () => {
    Alert.alert(
      "Annuler la demande",
      "Cette action est irréversible. Confirmer ?",
      [
        { text: "Retour", style: "cancel" },
        { text: "Oui, annuler", onPress: () => {
            updateDoc(doc(db, 'bloodRequests', requestId!), { status: STATUS.CANCELLED });
            setTimeout(() => onBack(), 1000);
          }, 
          style: "destructive" 
        }
      ]
    );
  };

  const handleFinalize = async (donorId?: string) => {
    if (!requestId) return;
    try {
      await updateDoc(doc(db, 'bloodRequests', requestId), {
        status: STATUS.COMPLETED,
        finalizedAt: serverTimestamp(),
        finalizedDonorId: donorId || 'scanned_donor'
      });
      Alert.alert("Succès", "Don finalisé avec succès ! Merci d'avoir sauvé une vie.");
    } catch (e) {
      Alert.alert("Erreur", "Impossible de finaliser le don.");
    }
  };

  const simulateScan = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.requestId === requestId) {
        setScannedData(parsed);
        Alert.alert("QR Code Valide", "Donneur identifié. Vous pouvez maintenant finaliser.");
      } else {
        Alert.alert("Erreur", "Ce QR Code ne correspond pas à cette demande.");
      }
    } catch (e) {
      Alert.alert("Erreur", "Format de QR Code invalide.");
    }
    setShowScanner(false);
  };

  // --- Composants de design ---
  const StatusDot = ({ isActive, isCurrent, isLast }) => (
    <View style={styles.stepIndicatorContainer}>
      <View style={[
        styles.stepCircle, 
        isActive && { borderColor: COLORS.primary },
        isCurrent && { backgroundColor: COLORS.primary, shadowColor: COLORS.primary, elevation: 8 }
      ]}>
        {isActive && !isCurrent && <View style={styles.innerCircle} />}
        {isCurrent && <View style={[styles.innerCircle, { backgroundColor: 'white' }]} />}
      </View>
      {!isLast && <View style={[styles.stepLine, isActive && { backgroundColor: COLORS.primary }]} />}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Premium */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideY }] }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={onOpenMenu} style={styles.menuButton}>
              <Icon name="menu" size={32} color={COLORS.secondary} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>{requestData?.title || 'Statut Urgence'}</Text>
              <View style={styles.badgeRow}>
                <View style={styles.bloodBadge}>
                   <Text style={styles.bloodBadgeText}>
                      {requestData?.bloodTypes?.join(', ') || 'O+'}
                   </Text>
                </View>
                <Text style={styles.subtitle}>Patient: {requestData?.patientName || 'N/A'}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.notifIcon} 
            onPress={() => onBack()}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 18, color: COLORS.secondary, fontWeight: 'bold' }}>✕</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Tracker Progress Card */}
        <View style={styles.mainCard}>
          <Text style={styles.cardHeader}>Progression du don</Text>
          
          <View style={styles.timeline}>
            {[
              { id: STATUS.PENDING, label: "Demande publiée", desc: "Visible par les donneurs" },
              { id: STATUS.ACCEPTED, label: "Donneur en route", desc: "Arrivée estimée 15 min" },
              { id: STATUS.COMPLETED, label: "Don finalisé", desc: "Sauver une vie" }
            ].map((step, index, array) => {
              const isActive = status === step.id || (status === STATUS.ACCEPTED && index === 0) || (status === STATUS.COMPLETED);
              const isCurrent = status === step.id;
              return (
                <View key={step.id} style={styles.stepRow}>
                  <StatusDot isActive={isActive} isCurrent={isCurrent} isLast={index === array.length - 1} />
                  <View style={styles.stepTextContainer}>
                    <Text style={[styles.stepLabel, isActive && styles.textActive]}>{step.label}</Text>
                    <Text style={styles.stepDesc}>{step.desc}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Section Donneurs qui ont accepté */}
        {donors.length > 0 && (
          <View style={styles.donorsCard}>
            <Text style={styles.donorsTitle}>🩸 {donors.length} donneur{donors.length > 1 ? 's' : ''} disponible{donors.length > 1 ? 's' : ''}</Text>
            {donors.map(donor => (
              <TouchableOpacity key={donor.id} style={styles.donorRow} onPress={() => contactDonor(donor)}>
                <View style={styles.donorAvatar}>
                  <Text style={styles.donorAvatarText}>{(donor.donorName || '?')[0]}</Text>
                </View>
                <View style={styles.donorInfo}>
                  <Text style={styles.donorName}>{donor.donorName}</Text>
                  <Text style={styles.donorBlood}>Groupe : {donor.bloodType}</Text>
                </View>
                <View style={styles.contactBtns}>
                  <Icon name="whatsapp" size={22} color="#25D366" />
                  <Icon name="message-text" size={22} color={COLORS.secondary} style={{ marginLeft: 12 }} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Dynamic Contextual Section */}
        {status === STATUS.ACCEPTED && (
          <Animated.View style={[styles.actionCard, { opacity: fadeAnim }]}>
            <View style={styles.qrHeader}>
              <Icon name="qrcode-scan" size={40} color="white" />
              <Text style={styles.qrTitle}>Validation du Donneur</Text>
              <Text style={styles.qrSub}>Scannez le Pass de Validation du donneur une fois sur place.</Text>
            </View>
            
            {scannedData ? (
              <View style={styles.scannedInfo}>
                <Text style={styles.scannedText}>✅ Donneur Validé</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.scanBtn} onPress={() => setShowScanner(true)}>
                <Icon name="camera" size={24} color={COLORS.secondary} />
                <Text style={styles.scanBtnText}>Scanner le Pass du Donneur</Text>
              </TouchableOpacity>
            )}

            <View style={styles.progressionDetail}>
               <Text style={styles.progressionDetailText}>
                 {requestData?.acceptedCount || 0} / {requestData?.requiredPeople || 30} donneurs trouvés
               </Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.finalizeBtn, (!scannedData && donors.length === 0) && { opacity: 0.5 }]} 
              onPress={() => handleFinalize(scannedData?.donorId)}
              disabled={!scannedData && donors.length === 0}
            >
               <Icon name="check-decagram" size={20} color="white" />
               <Text style={styles.finalizeBtnText}>Finaliser la demande</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.ghostButtonWhite, { marginTop: 12 }]} onPress={onBack}>
               <Text style={styles.ghostButtonWhiteText}>Fermer</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {status === STATUS.PENDING && (
          <View style={styles.searchingArea}>
             <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }], opacity: pulseAnim.interpolate({ inputRange: [1, 1.15], outputRange: [0.3, 0] }) }]} />
             <View style={styles.pulseCore} />
             <Text style={styles.searchingTitle}>Recherche en cours...</Text>
             <Text style={styles.searchingSub}>Nous avons alerté 12 donneurs à proximité</Text>
          </View>
        )}

        {/* Footer Actions */}
        {(status === STATUS.PENDING || status === STATUS.ACCEPTED) && (
          <TouchableOpacity style={styles.ghostButton} onPress={handleCancel}>
            <Text style={styles.ghostButtonText}>Annuler la demande d'urgence</Text>
          </TouchableOpacity>
        )}

      </ScrollView>

      {/* MODAL SCANNER (SIMULATION OU CAMERA) */}
      <Modal visible={showScanner} animationType="slide">
        <SafeAreaView style={styles.scannerModal}>
          <View style={styles.scannerHeader}>
            <Text style={styles.scannerTitle}>Scanner le Pass</Text>
            <TouchableOpacity onPress={() => setShowScanner(false)}>
              <Icon name="close" size={28} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.scannerViewport}>
             <Icon name="qrcode-scan" size={150} color={COLORS.muted} opacity={0.3} />
             <Text style={styles.scannerHint}>Placez le QR Code dans le cadre</Text>
          </View>

          <View style={styles.scannerFooter}>
            <Text style={styles.simText}>Simulation de Scan pour test :</Text>
            <View style={styles.simBtns}>
              {donors.map(donor => (
                <TouchableOpacity 
                  key={donor.id} 
                  style={styles.simBtn} 
                  onPress={() => simulateScan(JSON.stringify({ requestId, donorId: donor.donorId }))}
                >
                  <Text style={styles.simBtnText}>Simuler {donor.donorName}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 24, paddingBottom: 60 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 32,
    marginTop: Platform.OS === 'android' ? 20 : 0
  },
  menuButton: {
    marginRight: 16,
  },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.secondary, letterSpacing: -1 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  bloodBadge: { backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginRight: 8 },
  bloodBadgeText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  subtitle: { fontSize: 14, color: COLORS.text.muted, fontWeight: '600' },
  notifIcon: { width: 44, height: 44, backgroundColor: 'white', borderRadius: 14, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  dot: { width: 8, height: 8, backgroundColor: COLORS.primary, borderRadius: 4, position: 'absolute', top: 12, right: 12, borderWidth: 2, borderColor: 'white' },
  
  mainCard: { 
    backgroundColor: 'white', 
    borderRadius: 28, 
    padding: 24, 
    shadowColor: COLORS.secondary, 
    shadowOpacity: 0.08, 
    shadowRadius: 24, 
    elevation: 4,
    marginBottom: 24
  },
  cardHeader: { fontSize: 17, fontWeight: '800', color: COLORS.secondary, marginBottom: 28 },
  timeline: { paddingLeft: 4 },
  stepRow: { flexDirection: 'row', marginBottom: 4 },
  stepIndicatorContainer: { alignItems: 'center', width: 24, marginRight: 18 },
  stepCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: '#E2E8F0', backgroundColor: 'white', zIndex: 1, justifyContent: 'center', alignItems: 'center' },
  innerCircle: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CBD5E1' },
  stepLine: { width: 3, height: 45, backgroundColor: '#F1F5F9', marginTop: -2, marginBottom: -2 },
  stepTextContainer: { flex: 1, paddingTop: 0 },
  stepLabel: { fontSize: 16, fontWeight: '700', color: '#94A3B8' },
  textActive: { color: COLORS.secondary },
  stepDesc: { fontSize: 13, color: '#94A3B8', marginTop: 2, marginBottom: 20 },

  actionCard: { 
    backgroundColor: COLORS.secondary, 
    borderRadius: 30, 
    padding: 28, 
    alignItems: 'center',
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10
  },
  qrHeader: { alignItems: 'center', marginBottom: 24 },
  qrTitle: { color: 'white', fontSize: 19, fontWeight: '800' },
  qrSub: { color: 'rgba(255,255,255,0.6)', textAlign: 'center', fontSize: 13, marginTop: 4 },
  qrContainer: { padding: 20, backgroundColor: 'white', borderRadius: 24, marginBottom: 28 },
  qrGlow: { shadowColor: COLORS.primary, shadowOpacity: 0.2, shadowRadius: 15 },
  chatButton: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 16, width: '100%', borderRadius: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  chatButtonText: { color: 'white', fontWeight: '700', fontSize: 15 },

  searchingArea: { alignItems: 'center', padding: 40 },
  pulseCircle: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: COLORS.primary },
  pulseCore: { width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.primary, marginBottom: 20 },
  searchingTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },
  searchingSub: { color: COLORS.text.muted, marginTop: 8, fontSize: 14 },

  ghostButton: { marginTop: 24, padding: 16, alignItems: 'center' },
  ghostButtonText: { color: COLORS.primary, fontWeight: '700', fontSize: 15, opacity: 0.8 },

  donorsCard:      { backgroundColor: 'white', borderRadius: 24, padding: 20, marginBottom: 24, elevation: 3, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12 },
  donorsTitle:     { fontSize: 16, fontWeight: '800', color: COLORS.secondary, marginBottom: 16 },
  donorRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  donorAvatar:     { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  donorAvatarText: { color: 'white', fontWeight: '900', fontSize: 18 },
  donorInfo:       { flex: 1 },
  donorName:       { fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  donorBlood:      { fontSize: 12, color: COLORS.text.muted, marginTop: 2 },
  contactBtns:     { flexDirection: 'row', alignItems: 'center' },
  finalizeBtn:     { backgroundColor: '#10B981', paddingVertical: 16, width: '100%', borderRadius: 18, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10, shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5, marginTop: 15 },
  finalizeBtnText: { color: 'white', fontWeight: '800', fontSize: 15 },
  scanBtn: { backgroundColor: 'white', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  scanBtnText: { color: COLORS.secondary, fontWeight: '800' },
  scannedInfo: { backgroundColor: 'rgba(255,255,255,0.2)', padding: 12, borderRadius: 12, marginBottom: 15 },
  scannedText: { color: 'white', fontWeight: 'bold' },
  ghostButtonWhite: { padding: 12 },
  ghostButtonWhiteText: { color: 'white', opacity: 0.7, fontWeight: '700' },
  scannerModal: { flex: 1, backgroundColor: 'white' },
  scannerHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  scannerTitle: { fontSize: 22, fontWeight: '900', color: COLORS.secondary },
  scannerViewport: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC', margin: 20, borderRadius: 30, borderStyle: 'dashed', borderWidth: 2, borderColor: '#CBD5E1' },
  scannerHint: { marginTop: 20, color: COLORS.text.muted, fontWeight: '600' },
  scannerFooter: { padding: 30, alignItems: 'center' },
  simText: { fontSize: 13, color: COLORS.text.muted, marginBottom: 15 },
  simBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  simBtn: { backgroundColor: COLORS.background, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  simBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  progressionDetail: { marginBottom: 15, alignItems: 'center' },
  progressionDetailText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
});

export default BloodRequestStatus;
