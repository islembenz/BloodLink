import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Animated,
  Alert,
  StatusBar,
  Platform
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// --- Palette de couleurs Premium ---
const COLORS = {
  primary: '#E63946', // Blood Red
  secondary: '#1D3557', // Deep Navy
  accent: '#A8DADC', // Soft Teal
  background: '#F1F5F9', // Ultra Light Grey
  white: '#FFFFFF',
  status: {
    pending: '#F59E0B',
    accepted: '#10B981',
    completed: '#3B82F6',
    error: '#EF4444'
  },
  text: {
    dark: '#0F172A',
    muted: '#64748B'
  }
};

const STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

const BloodRequestStatus = ({ onBack, onOpenMenu }) => {
  const [status, setStatus] = useState(STATUS.ACCEPTED);
  
  // -- Animations --
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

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
            setStatus(STATUS.CANCELLED);
            setTimeout(() => onBack(), 1000); // Retour automatique après annulation
          }, 
          style: "destructive" 
        }
      ]
    );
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
              <Text style={styles.title}>Statut Urgence</Text>
              <View style={styles.badgeRow}>
                <View style={styles.bloodBadge}><Text style={styles.bloodBadgeText}>O+</Text></View>
                <Text style={styles.subtitle}>ID: #REQ-8829</Text>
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

        {/* Dynamic Contextual Section */}
        {status === STATUS.ACCEPTED && (
          <Animated.View style={[styles.actionCard, { opacity: fadeAnim }]}>
            <View style={styles.qrHeader}>
              <Text style={styles.qrTitle}>Validation QR</Text>
              <Text style={styles.qrSub}>Présentez ce code au donneur à son arrivée</Text>
            </View>
            
            <View style={styles.qrContainer}>
               <View style={styles.qrGlow}>
                <QRCode value="BLOODLINK-123" size={160} color={COLORS.secondary} backgroundColor="transparent" />
               </View>
            </View>

            <TouchableOpacity style={styles.chatButton} activeOpacity={0.8}>
                <Text style={styles.chatButtonText}>Contacter le donneur</Text>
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
  ghostButtonText: { color: COLORS.primary, fontWeight: '700', fontSize: 15, opacity: 0.8 }
});

export default BloodRequestStatus;
