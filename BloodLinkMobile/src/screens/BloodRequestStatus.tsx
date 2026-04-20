import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

const { width } = Dimensions.get('window');

// Types de statuts
const STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

const BloodRequestStatus = () => {
  const [status, setStatus] = useState(STATUS.ACCEPTED); 
  const [fadeAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Fade in intro
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Pulse animation for searching
    if (status === STATUS.PENDING) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [status]);

  const handleCancel = () => {
    Alert.alert(
      "Annuler la demande",
      "Êtes-vous sûr de vouloir annuler votre demande de sang ?",
      [
        { text: "Non", style: "cancel" },
        { 
          text: "Oui, annuler", 
          onPress: () => setStatus(STATUS.CANCELLED),
          style: "destructive" 
        }
      ]
    );
  };

  const renderStatusStep = (stepStatus, label, isLast = false) => {
    const isActive = status === stepStatus || 
                   (status === STATUS.ACCEPTED && stepStatus === STATUS.PENDING) ||
                   (status === STATUS.COMPLETED);
                   
    const isCurrent = status === stepStatus;

    return (
      <View style={styles.stepContainer}>
        <View style={styles.stepIndicatorContainer}>
          <View style={[
            styles.stepCircle, 
            isActive && styles.activeStepCircle,
            isCurrent && styles.currentStepCircle
          ]}>
            {isActive && <View style={styles.innerCircle} />}
          </View>
          {!isLast && <View style={[styles.stepLine, isActive && styles.activeStepLine]} />}
        </View>
        <Text style={[
          styles.stepLabel, 
          isActive && styles.activeStepLabel,
          isCurrent && styles.currentStepLabel
        ]}>
          {label}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={styles.title}>Suivi du Don</Text>
          <Text style={styles.subtitle}>Demande d'urgence • Groupe O+</Text>
        </Animated.View>

        {/* Status Tracker Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Évolution de la demande</Text>
          <View style={styles.stepsWrapper}>
            {renderStatusStep(STATUS.PENDING, "Demande envoyée")}
            {renderStatusStep(STATUS.ACCEPTED, "Donneur accepté")}
            {renderStatusStep(STATUS.COMPLETED, "Don effectué", true)}
          </View>
        </View>

        {/* QR Code Section (Only if Accepted) */}
        {status === STATUS.ACCEPTED && (
          <Animated.View style={[styles.qrCard, { opacity: fadeAnim }]}>
            <Text style={styles.qrTitle}>Validation du don</Text>
            <Text style={styles.qrDescription}>
              Le donneur scannera ce code pour confirmer son arrivée et le prélèvement.
            </Text>
            
            <View style={styles.qrWrapper}>
              <View style={styles.qrBorder}>
                <QRCode
                  value="BLOODLINK-REQ-12345"
                  size={180}
                  color="#1D3557"
                  backgroundColor="white"
                />
              </View>
            </View>

            <View style={styles.infoBadge}>
              <Text style={styles.infoText}>Identifiant: #REQ-8829</Text>
            </View>
          </Animated.View>
        )}

        {/* Pending State Layout */}
        {status === STATUS.PENDING && (
          <View style={styles.pendingContainer}>
            <Text style={styles.loaderTitle}>Recherche d'un donneur...</Text>
            <View style={styles.pulseContainer}>
               <Animated.View style={[
                 styles.pulseCircle,
                 { transform: [{ scale: pulseAnim }], opacity: pulseAnim.interpolate({
                   inputRange: [1, 1.2],
                   outputRange: [0.6, 0.2]
                 }) }
               ]} />
               <View style={[styles.pulseCircle, { position: 'absolute', opacity: 0.8 }]} />
            </View>
            <Text style={styles.pendingText}>
              Nous avons alerté les donneurs à proximité. Vous serez notifié dès qu'un donneur accepte.
            </Text>
          </View>
        )}

        {/* Cancellation Section */}
        {(status === STATUS.PENDING || status === STATUS.ACCEPTED) && (
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={handleCancel}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Annuler ma demande</Text>
          </TouchableOpacity>
        )}

        {/* Cancelled State */}
        {status === STATUS.CANCELLED && (
          <View style={styles.cancelledCard}>
            <Text style={styles.cancelledText}>Demande Annulée</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => setStatus(STATUS.PENDING)}
            >
              <Text style={styles.retryButtonText}>Relancer une demande</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 25,
    marginTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1D3557',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#457B9D',
    marginTop: 4,
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#1D3557',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D3557',
    marginBottom: 25,
  },
  stepsWrapper: {
    paddingLeft: 10,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepIndicatorContainer: {
    alignItems: 'center',
    width: 30,
  },
  stepCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: 'white',
    zIndex: 1,
  },
  activeStepCircle: {
    borderColor: '#E63946',
  },
  currentStepCircle: {
    backgroundColor: '#E63946',
    transform: [{ scale: 1.2 }],
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E63946',
    position: 'absolute',
    top: 4,
    left: 4,
  },
  stepLine: {
    width: 2,
    height: 40,
    backgroundColor: '#E2E8F0',
  },
  activeStepLine: {
    backgroundColor: '#E63946',
  },
  stepLabel: {
    marginLeft: 15,
    fontSize: 16,
    color: '#94A3B8',
    height: 40,
    fontWeight: '500',
  },
  activeStepLabel: {
    color: '#1D3557',
  },
  currentStepLabel: {
    fontWeight: '700',
    color: '#E63946',
  },
  qrCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#1D3557',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  qrTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D3557',
    marginBottom: 10,
  },
  qrDescription: {
    fontSize: 14,
    color: '#457B9D',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  qrWrapper: {
    padding: 15,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    marginBottom: 20,
  },
  qrBorder: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  infoBadge: {
    backgroundColor: '#F1FAEE',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 100,
  },
  infoText: {
    color: '#1D3557',
    fontWeight: '600',
    fontSize: 12,
  },
  cancelButton: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#E63946',
    fontWeight: '600',
    fontSize: 16,
  },
  pendingContainer: {
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  loaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1D3557',
    marginBottom: 15,
  },
  pendingText: {
    textAlign: 'center',
    color: '#64748B',
    lineHeight: 22,
  },
  cancelledCard: {
    padding: 30,
    backgroundColor: '#FFF1F2',
    borderRadius: 24,
    alignItems: 'center',
  },
  cancelledText: {
    color: '#E63946',
    fontWeight: '700',
    fontSize: 18,
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#E63946',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  pulseCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E6394620',
    marginBottom: 20,
  },
});

export default BloodRequestStatus;
