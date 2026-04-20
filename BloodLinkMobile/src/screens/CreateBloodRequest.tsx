import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Animated,
  Dimensions,
  Platform,
  StatusBar
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const THEMES = {
  URGENT: { primary: '#E63946', bg: '#FEF2F2', text: '#7F1D1D' },
  MODERATE: { primary: '#F59E0B', bg: '#FFFBEB', text: '#78350F' },
  NORMAL: { primary: '#1D3557', bg: '#F1F5F9', text: '#1E293B' },
};

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const HOSPITALS = [
  'Hôpital Central de Tunis',
  'Clinique El Amen',
  'Hôpital Charles Nicolle',
  'Clinique Taoufik'
];

const CreateBloodRequest = ({ onBroadcast, onBack, onOpenMenu }) => {
  const [urgency, setUrgency] = useState('NORMAL');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedHospital, setSelectedHospital] = useState('');
  
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const currentTheme = THEMES[urgency];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.bg }]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onOpenMenu} style={styles.menuButton}>
            <Icon name="menu" size={32} color="#1E293B" />
          </TouchableOpacity>
          <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
            <Text style={styles.title}>Nouvelle Demande</Text>
            <Text style={styles.subtitle}>Sélectionnez les détails requis</Text>
          </Animated.View>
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
          <Text style={styles.sectionTitle}>Groupe Sanguin</Text>
          <View style={styles.groupGrid}>
            {BLOOD_GROUPS.map((group) => (
              <TouchableOpacity
                key={group}
                onPress={() => setSelectedGroup(group)}
                style={[
                  styles.groupButton,
                  selectedGroup === group && { backgroundColor: currentTheme.primary, borderColor: currentTheme.primary }
                ]}
              >
                <Text style={[styles.groupButtonText, selectedGroup === group && { color: 'white' }]}>{group}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Hospital List Selector */}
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
                <Text style={[styles.hospitalName, selectedHospital === hosp && { color: currentTheme.primary }]}>{hosp}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reason Section */}
        <View style={styles.mainCard}>
           <Text style={styles.inputLabel}>Informations complémentaires</Text>
           <View style={styles.inputWrapper}>
              <TextInput
                placeholder="Ex: Chirurgie urgente..."
                style={styles.input}
                multiline
                placeholderTextColor="#94A3B8"
              />
           </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity 
          style={[styles.submitButton, { backgroundColor: currentTheme.primary, opacity: (!selectedGroup || !selectedHospital) ? 0.5 : 1 }]}
          onPress={() => onBroadcast()}
          disabled={!selectedGroup || !selectedHospital}
          activeOpacity={0.9}
        >
          <Text style={styles.submitButtonText}>Diffuser la demande</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 140 },
  header: { marginBottom: 32, flexDirection: 'row', alignItems: 'center' },
  menuButton: { marginRight: 16 },
  title: { fontSize: 32, fontWeight: '900', color: '#1E293B', letterSpacing: -1 },
  subtitle: { fontSize: 16, color: '#64748B', marginTop: 4 },
  
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: '#64748B', marginBottom: 16, textTransform: 'uppercase' },

  urgencyRow: { flexDirection: 'row', justifyContent: 'space-between' },
  urgencyCard: { flex: 1, marginHorizontal: 4, paddingVertical: 12, borderRadius: 12, backgroundColor: 'white', alignItems: 'center', borderWidth: 1.5, borderColor: '#E2E8F0' },
  urgencyLabel: { fontWeight: '700', fontSize: 12, color: '#64748B' },

  groupGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  groupButton: { width: '23%', aspectRatio: 1, backgroundColor: 'white', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: '#E2E8F0' },
  groupButtonText: { fontSize: 18, fontWeight: '800', color: '#1E293B' },

  hospitalList: { gap: 10 },
  hospitalCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2E8F0' },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#E2E8F0', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  hospitalName: { fontSize: 15, fontWeight: '600', color: '#475569' },

  mainCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, marginBottom: 24 },
  inputLabel: { fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 12 },
  inputWrapper: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, height: 80 },
  input: { fontSize: 15, color: '#1E293B' },

  submitButton: { height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 15, elevation: 8 },
  submitButtonText: { color: 'white', fontSize: 18, fontWeight: '800' }
});

export default CreateBloodRequest;
