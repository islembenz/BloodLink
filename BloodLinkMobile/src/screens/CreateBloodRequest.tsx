import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Animated,
  Alert,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { auth, db } from '../api/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const THEMES = {
  URGENT:   { primary: '#E63946', bg: '#FEF2F2', text: '#7F1D1D' },
  MODERATE: { primary: '#F59E0B', bg: '#FFFBEB', text: '#78350F' },
  NORMAL:   { primary: '#1D3557', bg: '#F1F5F9', text: '#1E293B' },
};

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const HOSPITALS = [
  'Hôpital Central de Tunis',
  'Clinique El Amen',
  'Hôpital Charles Nicolle',
  'Clinique Taoufik'
];

const CreateBloodRequest = ({ onBroadcast, onBack, onOpenMenu }) => {
  const [urgency, setUrgency]               = useState('NORMAL');
  const [patientName, setPatientName]       = useState('');
  const [title, setTitle]                   = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [requiredPeople, setRequiredPeople] = useState('1');
  const [notes, setNotes]                   = useState('');
  const [loading, setLoading]               = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const currentTheme = THEMES[urgency];

  // ─── Soumission vers Firestore ─────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!patientName.trim() || !title.trim() || selectedGroups.length === 0 || !selectedHospital) {
      Alert.alert('Champs requis', 'Veuillez remplir le nom du patient, le titre, choisir au moins un groupe sanguin et un établissement.');
      return;
    }

    const donorLimit = parseInt(requiredPeople, 10) || 0;
    if (donorLimit > 30) {
      Alert.alert('Limite dépassée', 'Le nombre maximum de donneurs est fixé à 30 par alerte.');
      setRequiredPeople('30');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;

      const docRef = await addDoc(collection(db, 'bloodRequests'), {
        urgency,
        patientName: patientName.trim(),
        title:      title.trim(),
        bloodTypes:  selectedGroups,
        hospital:   selectedHospital,
        requiredPeople: Math.min(parseInt(requiredPeople, 10) || 1, 30),
        notes:      notes.trim(),
        status:     'PENDING',
        type:       'CITIZEN_SOS',
        requesterId: user?.uid || 'anonymous',
        createdAt:  serverTimestamp(),
      });

      // Passe l'ID du document au parent pour la page de statut
      onBroadcast(docRef.id);

    } catch (error: any) {
      Alert.alert("Erreur", error.message || "Impossible d'envoyer la demande.");
    } finally {
      setLoading(false);
    }
  };
  // ──────────────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.bg }]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.menuButton}>
            <Icon name="arrow-left" size={28} color="#1E293B" />
          </TouchableOpacity>
          <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
            <Text style={styles.title}>Nouvelle Demande</Text>
            <Text style={styles.subtitle}>Sélectionnez les détails requis</Text>
          </Animated.View>
        </View>

        {/* Patient Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nom du Patient *</Text>
          <View style={styles.inputWrapper}>
             <TextInput 
                placeholder="Ex: Jean Dupont"
                style={styles.input}
                value={patientName}
                onChangeText={setPatientName}
                placeholderTextColor="#94A3B8"
             />
          </View>
        </View>

        {/* Request Title */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Titre de la demande *</Text>
          <View style={styles.inputWrapper}>
             <TextInput 
                placeholder="Ex: Urgence Bloc Opératoire"
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#94A3B8"
             />
          </View>
        </View>

        {/* Urgency Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Niveau d'urgence</Text>
          <View style={styles.urgencyRow}>
            {Object.keys(THEMES).map((key) => (
              <TouchableOpacity
                key={key}
                onPress={() => setUrgency(key)}
                style={[
                  styles.urgencyCard,
                  urgency === key && { backgroundColor: THEMES[key].primary, borderColor: THEMES[key].primary }
                ]}
              >
                <Text style={[styles.urgencyLabel, urgency === key && { color: 'white' }]}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Blood Group Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Groupes Sanguins Requis *</Text>
          <View style={styles.groupGrid}>
            {BLOOD_GROUPS.map((group) => {
              const isSelected = selectedGroups.includes(group);
              return (
              <TouchableOpacity
                key={group}
                onPress={() => setSelectedGroups(prev => isSelected ? prev.filter(g => g !== group) : [...prev, group])}
                style={[
                  styles.groupButton,
                  isSelected && { backgroundColor: currentTheme.primary, borderColor: currentTheme.primary }
                ]}
              >
                <Text style={[styles.groupButtonText, isSelected && { color: 'white' }]}>{group}</Text>
              </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quantity Selection */}
        <View style={styles.section}>
           <Text style={styles.sectionTitle}>Nombre de donneurs nécessaires (Max 30)</Text>
           <View style={styles.inputWrapper}>
              <TextInput 
                 placeholder="Nombre de personnes (Max 30)"
                 style={styles.input}
                 keyboardType="numeric"
                 value={requiredPeople}
                 maxLength={2}
                 onChangeText={(val) => {
                    const cleaned = val.replace(/[^0-9]/g, '');
                    if (cleaned === '') {
                      setRequiredPeople('');
                      return;
                    }
                    const n = parseInt(cleaned, 10);
                    if (n > 30) {
                      setRequiredPeople('30');
                    } else {
                      setRequiredPeople(cleaned);
                    }
                 }}
                 placeholderTextColor="#94A3B8"
              />
           </View>
           <Text style={styles.limitNotice}>
             * La limite maximale est de 30 donneurs par alerte.
           </Text>
        </View>

        {/* Hospital Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Établissement</Text>
          <View style={styles.hospitalList}>
            {HOSPITALS.map((hosp) => (
              <TouchableOpacity
                key={hosp}
                onPress={() => setSelectedHospital(hosp)}
                style={[
                  styles.hospitalCard,
                  selectedHospital === hosp && { borderColor: currentTheme.primary, backgroundColor: 'white' }
                ]}
              >
                <View style={[styles.radioCircle, selectedHospital === hosp && { borderColor: currentTheme.primary }]}>
                  {selectedHospital === hosp && <View style={[styles.radioInner, { backgroundColor: currentTheme.primary }]} />}
                </View>
                <Text style={[styles.hospitalName, selectedHospital === hosp && { color: currentTheme.primary, fontWeight: '700' }]}>{hosp}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes complémentaires */}
        <View style={styles.mainCard}>
          <Text style={styles.inputLabel}>Informations complémentaires</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              placeholder="Ex: Chirurgie urgente, patient en salle 3..."
              style={styles.input}
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholderTextColor="#94A3B8"
            />
          </View>
        </View>

        {/* Bouton de soumission */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: currentTheme.primary, opacity: (!patientName.trim() || !title.trim() || selectedGroups.length === 0 || !selectedHospital || loading) ? 0.6 : 1 }
          ]}
          onPress={handleSubmit}
          disabled={!patientName.trim() || !title.trim() || selectedGroups.length === 0 || !selectedHospital || loading}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              <Icon name="broadcast" size={22} color="white" style={{ marginRight: 10 }} />
              <Text style={styles.submitButtonText}>Diffuser la demande</Text>
            </>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container:        { flex: 1 },
  scrollContent:    { padding: 24, paddingBottom: 140 },
  header:           { marginBottom: 32, flexDirection: 'row', alignItems: 'center' },
  menuButton:       { marginRight: 16 },
  title:            { fontSize: 32, fontWeight: '900', color: '#1E293B', letterSpacing: -1 },
  subtitle:         { fontSize: 16, color: '#64748B', marginTop: 4 },

  section:          { marginBottom: 28 },
  sectionTitle:     { fontSize: 14, fontWeight: '800', color: '#64748B', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
  limitNotice:      { fontSize: 11, color: '#E63946', fontStyle: 'italic', marginTop: 4, fontWeight: '600' },

  urgencyRow:       { flexDirection: 'row', justifyContent: 'space-between' },
  urgencyCard:      { flex: 1, marginHorizontal: 4, paddingVertical: 12, borderRadius: 12, backgroundColor: 'white', alignItems: 'center', borderWidth: 1.5, borderColor: '#E2E8F0' },
  urgencyLabel:     { fontWeight: '700', fontSize: 12, color: '#64748B' },

  groupGrid:        { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  groupButton:      { width: '23%', aspectRatio: 1, backgroundColor: 'white', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: '#E2E8F0' },
  groupButtonText:  { fontSize: 18, fontWeight: '800', color: '#1E293B' },

  hospitalList:     { gap: 10 },
  hospitalCard:     { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2E8F0' },
  radioCircle:      { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#E2E8F0', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  radioInner:       { width: 10, height: 10, borderRadius: 5 },
  hospitalName:     { fontSize: 15, fontWeight: '600', color: '#475569' },

  mainCard:         { backgroundColor: 'white', borderRadius: 20, padding: 20, marginBottom: 24 },
  inputLabel:       { fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 12 },
  inputWrapper:     { backgroundColor: 'white', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, borderWidth: 1.5, borderColor: '#E2E8F0', marginBottom: 8 },
  input:            { fontSize: 15, color: '#1E293B', minHeight: 48 },

  submitButton:     { height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 15, elevation: 8 },
  submitButtonText: { color: 'white', fontSize: 18, fontWeight: '800' },
});

export default CreateBloodRequest;
