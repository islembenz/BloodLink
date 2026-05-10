import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Dimensions, Animated, ScrollView, KeyboardAvoidingView,
  Platform, StatusBar, Alert, Modal, FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Mail, Lock, Phone, ArrowRight, ChevronLeft, Search, ChevronDown, X, Eye, EyeOff } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#FFFFFF',
  bg2: '#F8FAFC',
  text: '#1E293B',
  muted: '#64748B',
  border: '#E2E8F0',
};

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// ── Country codes list ────────────────────────────────────────────────────────
const COUNTRIES = [
  { code: 'DZ', name: 'Algérie', dial: '+213', flag: '🇩🇿' },
  { code: 'AF', name: 'Afghanistan', dial: '+93', flag: '🇦🇫' },
  { code: 'AL', name: 'Albanie', dial: '+355', flag: '🇦🇱' },
  { code: 'DE', name: 'Allemagne', dial: '+49', flag: '🇩🇪' },
  { code: 'SA', name: 'Arabie Saoudite', dial: '+966', flag: '🇸🇦' },
  { code: 'AR', name: 'Argentine', dial: '+54', flag: '🇦🇷' },
  { code: 'AU', name: 'Australie', dial: '+61', flag: '🇦🇺' },
  { code: 'AT', name: 'Autriche', dial: '+43', flag: '🇦🇹' },
  { code: 'BH', name: 'Bahreïn', dial: '+973', flag: '🇧🇭' },
  { code: 'BE', name: 'Belgique', dial: '+32', flag: '🇧🇪' },
  { code: 'BR', name: 'Brésil', dial: '+55', flag: '🇧🇷' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'CN', name: 'Chine', dial: '+86', flag: '🇨🇳' },
  { code: 'CY', name: 'Chypre', dial: '+357', flag: '🇨🇾' },
  { code: 'KM', name: 'Comores', dial: '+269', flag: '🇰🇲' },
  { code: 'KR', name: 'Corée du Sud', dial: '+82', flag: '🇰🇷' },
  { code: 'DK', name: 'Danemark', dial: '+45', flag: '🇩🇰' },
  { code: 'EG', name: 'Égypte', dial: '+20', flag: '🇪🇬' },
  { code: 'AE', name: 'Émirats Arabes Unis', dial: '+971', flag: '🇦🇪' },
  { code: 'ES', name: 'Espagne', dial: '+34', flag: '🇪🇸' },
  { code: 'US', name: 'États-Unis', dial: '+1', flag: '🇺🇸' },
  { code: 'ET', name: 'Éthiopie', dial: '+251', flag: '🇪🇹' },
  { code: 'FI', name: 'Finlande', dial: '+358', flag: '🇫🇮' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'GH', name: 'Ghana', dial: '+233', flag: '🇬🇭' },
  { code: 'GR', name: 'Grèce', dial: '+30', flag: '🇬🇷' },
  { code: 'IN', name: 'Inde', dial: '+91', flag: '🇮🇳' },
  { code: 'ID', name: 'Indonésie', dial: '+62', flag: '🇮🇩' },
  { code: 'IQ', name: 'Irak', dial: '+964', flag: '🇮🇶' },
  { code: 'IR', name: 'Iran', dial: '+98', flag: '🇮🇷' },
  { code: 'IE', name: 'Irlande', dial: '+353', flag: '🇮🇪' },
  { code: 'IT', name: 'Italie', dial: '+39', flag: '🇮🇹' },
  { code: 'JO', name: 'Jordanie', dial: '+962', flag: '🇯🇴' },
  { code: 'JP', name: 'Japon', dial: '+81', flag: '🇯🇵' },
  { code: 'KW', name: 'Koweït', dial: '+965', flag: '🇰🇼' },
  { code: 'LB', name: 'Liban', dial: '+961', flag: '🇱🇧' },
  { code: 'LY', name: 'Libye', dial: '+218', flag: '🇱🇾' },
  { code: 'MR', name: 'Mauritanie', dial: '+222', flag: '🇲🇷' },
  { code: 'MA', name: 'Maroc', dial: '+212', flag: '🇲🇦' },
  { code: 'MX', name: 'Mexique', dial: '+52', flag: '🇲🇽' },
  { code: 'NL', name: 'Pays-Bas', dial: '+31', flag: '🇳🇱' },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬' },
  { code: 'NO', name: 'Norvège', dial: '+47', flag: '🇳🇴' },
  { code: 'OM', name: 'Oman', dial: '+968', flag: '🇴🇲' },
  { code: 'PK', name: 'Pakistan', dial: '+92', flag: '🇵🇰' },
  { code: 'PS', name: 'Palestine', dial: '+970', flag: '🇵🇸' },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹' },
  { code: 'QA', name: 'Qatar', dial: '+974', flag: '🇶🇦' },
  { code: 'RU', name: 'Russie', dial: '+7', flag: '🇷🇺' },
  { code: 'SN', name: 'Sénégal', dial: '+221', flag: '🇸🇳' },
  { code: 'SO', name: 'Somalie', dial: '+252', flag: '🇸🇴' },
  { code: 'SD', name: 'Soudan', dial: '+249', flag: '🇸🇩' },
  { code: 'SE', name: 'Suède', dial: '+46', flag: '🇸🇪' },
  { code: 'CH', name: 'Suisse', dial: '+41', flag: '🇨🇭' },
  { code: 'SY', name: 'Syrie', dial: '+963', flag: '🇸🇾' },
  { code: 'TN', name: 'Tunisie', dial: '+216', flag: '🇹🇳' },
  { code: 'TR', name: 'Turquie', dial: '+90', flag: '🇹🇷' },
  { code: 'GB', name: 'Royaume-Uni', dial: '+44', flag: '🇬🇧' },
  { code: 'YE', name: 'Yémen', dial: '+967', flag: '🇾🇪' },
];

// ── Country Picker Modal ──────────────────────────────────────────────────────
const CountryPickerModal = ({
  visible, onSelect, onClose
}: {
  visible: boolean;
  onSelect: (c: typeof COUNTRIES[0]) => void;
  onClose: () => void;
}) => {
  const [search, setSearch] = useState('');
  const filtered = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.dial.includes(search)
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={ms.overlay}>
        <View style={ms.sheet}>
          {/* Header */}
          <View style={ms.sheetHeader}>
            <Text style={ms.sheetTitle}>Indicatif pays</Text>
            <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
              <X size={20} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={ms.searchBar}>
            <Search size={18} color={COLORS.muted} />
            <TextInput
              style={ms.searchInput}
              placeholder="Rechercher un pays..."
              placeholderTextColor={COLORS.muted}
              value={search}
              onChangeText={setSearch}
              autoFocus
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <X size={16} color={COLORS.muted} />
              </TouchableOpacity>
            )}
          </View>

          {/* List */}
          <FlatList
            data={filtered}
            keyExtractor={item => item.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity style={ms.row} onPress={() => { onSelect(item); onClose(); }}>
                <Text style={ms.flag}>{item.flag}</Text>
                <Text style={ms.countryName}>{item.name}</Text>
                <Text style={ms.dial}>{item.dial}</Text>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={ms.sep} />}
          />
        </View>
      </View>
    </Modal>
  );
};

const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: height * 0.82, paddingBottom: 30 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },
  closeBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.bg2, justifyContent: 'center', alignItems: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg2, borderRadius: 16, marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 14, height: 48, gap: 10 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 20, gap: 14 },
  flag: { fontSize: 26 },
  countryName: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '600' },
  dial: { fontSize: 14, fontWeight: '800', color: COLORS.secondary },
  sep: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 20 },
});

// ── Main Screen ───────────────────────────────────────────────────────────────
const RegisterScreen: React.FC<{ onNext: (data: any) => void, onBack: () => void }> = ({ onNext, onBack }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localPhone, setLocalPhone] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]); // Algeria default
  const [showPicker, setShowPicker] = useState(false);
  const [bloodType, setBloodType] = useState('O+');

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, []);

  const fullPhone = `${selectedCountry.dial}${localPhone.replace(/^0+/, '')}`;

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhone = (local: string, countryCode: string) => {
    const cleanPhone = local.replace(/\D/g, ''); // retire tout ce qui n'est pas chiffre
    if (countryCode === 'DZ') {
      // Pour l'Algérie : 05, 06 ou 07 suivi de 8 chiffres (ou sans le 0 : 5, 6, 7 et 8 chiffres)
      const dzRegex = /^(0|)[567]\d{8}$/;
      return dzRegex.test(cleanPhone);
    }
    // Pour les autres pays : vérifier qu'il y a entre 6 et 15 chiffres
    return cleanPhone.length >= 6 && cleanPhone.length <= 15;
  };

  const handleNext = () => {
    if (!name || !email || !password || !localPhone) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (!isValidEmail(email.trim())) {
      Alert.alert('Email invalide', 'Veuillez entrer une adresse email valide (ex: nom@email.com).');
      return;
    }

    if (!isValidPhone(localPhone.trim(), selectedCountry.code)) {
      if (selectedCountry.code === 'DZ') {
        Alert.alert('Numéro invalide', 'Veuillez entrer un numéro algérien valide (ex: 0550... ou 0660...).');
      } else {
        Alert.alert('Numéro invalide', 'Veuillez entrer un numéro de téléphone valide.');
      }
      return;
    }

    onNext({ name: name.trim(), email: email.trim(), password, phone: fullPhone, bloodType });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ChevronLeft size={28} color={COLORS.secondary} />
          </TouchableOpacity>

          <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
            <Text style={styles.title}>Devenir Héros</Text>
            <Text style={styles.subtitle}>Étape 1: Vos informations de base</Text>
          </Animated.View>

          <Animated.View style={[styles.form, { opacity: fadeAnim }]}>
            {/* Name */}
            <InputItem icon={<User size={20} color={COLORS.muted} />} placeholder="Nom complet" value={name} onChangeText={setName} />
            {/* Email */}
            <InputItem icon={<Mail size={20} color={COLORS.muted} />} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

            {/* Phone with country picker */}
            <Text style={styles.fieldLabel}>Numéro de téléphone</Text>
            <View style={styles.phoneRow}>
              {/* Country selector */}
              <TouchableOpacity style={styles.countryBtn} onPress={() => setShowPicker(true)} activeOpacity={0.7}>
                <Text style={styles.flagText}>{selectedCountry.flag}</Text>
                <Text style={styles.dialText}>{selectedCountry.dial}</Text>
                <ChevronDown size={14} color={COLORS.muted} />
              </TouchableOpacity>

              {/* Local number */}
              <View style={styles.phoneInputWrapper}>
                <Phone size={18} color={COLORS.muted} />
                <TextInput
                  style={styles.phoneInput}
                  placeholder="5XX XXX XXX"
                  placeholderTextColor={COLORS.muted}
                  value={localPhone}
                  onChangeText={setLocalPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
            <Text style={styles.phonePreview}>
              Numéro complet : <Text style={{ color: COLORS.secondary, fontWeight: '800' }}>{fullPhone || '—'}</Text>
            </Text>

            {/* Password */}
            <InputItem 
              icon={<Lock size={20} color={COLORS.muted} />} 
              placeholder="Mot de passe" 
              value={password} 
              onChangeText={setPassword} 
              secureTextEntry={!showPassword}
              rightIcon={showPassword ? <EyeOff size={20} color={COLORS.muted} /> : <Eye size={20} color={COLORS.muted} />}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            {/* Blood type */}
            <Text style={styles.sectionTitle}>Votre Groupe Sanguin</Text>
            <View style={styles.bloodGrid}>
              {BLOOD_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.bloodItem, bloodType === type && styles.bloodItemActive]}
                  onPress={() => setBloodType(type)}
                >
                  <Text style={[styles.bloodText, bloodType === type && styles.bloodTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.infoNote}>
              <Text style={styles.infoNoteText}>
                Dernière étape : vous allez passer un court test d'éligibilité.
              </Text>
            </View>

            <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.8}>
              <Text style={styles.nextBtnText}>Passer l'évaluation</Text>
              <ArrowRight size={20} color="white" />
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CountryPickerModal
        visible={showPicker}
        onSelect={setSelectedCountry}
        onClose={() => setShowPicker(false)}
      />
    </SafeAreaView>
  );
};

const InputItem = ({ icon, rightIcon, onRightIconPress, ...props }: any) => (
  <View style={styles.inputWrapper}>
    <View style={styles.inputIcon}>{icon}</View>
    <TextInput style={styles.input} placeholderTextColor={COLORS.muted} {...props} />
    {rightIcon && (
      <TouchableOpacity onPress={onRightIconPress} style={{ padding: 5 }}>
        {rightIcon}
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scrollContent: { padding: 30, paddingTop: 10 },
  backBtn: { width: 50, height: 50, borderRadius: 15, backgroundColor: COLORS.bg2, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  header: { marginBottom: 36 },
  title: { fontSize: 32, fontWeight: '900', color: COLORS.secondary, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.muted, marginTop: 8, fontWeight: '600' },
  form: { width: '100%' },

  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg2, borderRadius: 20, paddingHorizontal: 16, height: 60, marginBottom: 12, borderWidth: 1.5, borderColor: COLORS.border },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },

  fieldLabel: { fontSize: 13, fontWeight: '700', color: COLORS.muted, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.4 },

  phoneRow: { flexDirection: 'row', gap: 10, marginBottom: 6 },
  countryBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg2, borderRadius: 20, paddingHorizontal: 14, height: 60, gap: 6, borderWidth: 1.5, borderColor: COLORS.border },
  flagText: { fontSize: 22 },
  dialText: { fontSize: 15, fontWeight: '800', color: COLORS.secondary },
  phoneInputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg2, borderRadius: 20, paddingHorizontal: 16, height: 60, borderWidth: 1.5, borderColor: COLORS.border, gap: 10 },
  phoneInput: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },
  phonePreview: { fontSize: 12, color: COLORS.muted, fontWeight: '500', marginBottom: 14, marginLeft: 4 },

  sectionTitle: { fontSize: 13, fontWeight: '800', color: COLORS.muted, marginTop: 10, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.4 },
  bloodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  bloodItem: { width: (width - 90) / 4, height: 50, borderRadius: 15, backgroundColor: COLORS.bg2, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border },
  bloodItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  bloodText: { fontSize: 16, fontWeight: '800', color: COLORS.secondary },
  bloodTextActive: { color: 'white' },

  infoNote: { backgroundColor: '#FEF2F2', padding: 16, borderRadius: 16, marginVertical: 10 },
  infoNoteText: { color: COLORS.primary, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  nextBtn: { backgroundColor: COLORS.secondary, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.secondary, shadowOpacity: 0.2, shadowRadius: 15, elevation: 8, marginTop: 10, gap: 10 },
  nextBtnText: { color: 'white', fontSize: 18, fontWeight: '800' },
});

export default RegisterScreen;
