import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Dimensions, 
  Animated, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Mail, Lock, Phone, ArrowRight, ChevronLeft, Droplet } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  inputBg: '#F8FAFC'
};

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const RegisterScreen: React.FC<{ onNext: (data: any) => void, onBack: () => void }> = ({ onNext, onBack }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, []);

  const handleNext = () => {
    if (!name || !email || !password || !phone) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }
    onNext({ name, email, password, phone, bloodType });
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
            <InputItem icon={<User size={20} color={COLORS.muted} />} placeholder="Nom complet" value={name} onChangeText={setName} />
            <InputItem icon={<Mail size={20} color={COLORS.muted} />} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
            <InputItem icon={<Phone size={20} color={COLORS.muted} />} placeholder="Numéro de téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <InputItem icon={<Lock size={20} color={COLORS.muted} />} placeholder="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry />

            {/* Sélecteur de Groupe Sanguin */}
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

            <TouchableOpacity 
              style={styles.nextBtn} 
              onPress={handleNext}
              activeOpacity={0.8}
            >
              <Text style={styles.nextBtnText}>Passer l'évaluation</Text>
              <ArrowRight size={20} color="white" />
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const InputItem = ({ icon, ...props }) => (
  <View style={styles.inputWrapper}>
    <View style={styles.inputIcon}>{icon}</View>
    <TextInput style={styles.input} placeholderTextColor={COLORS.muted} {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scrollContent: { padding: 30, paddingTop: 10 },
  backBtn: { width: 50, height: 50, borderRadius: 15, backgroundColor: COLORS.inputBg, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  header: { marginBottom: 40 },
  title: { fontSize: 32, fontWeight: '900', color: COLORS.secondary, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.muted, marginTop: 8, fontWeight: '600' },
  form: { width: '100%' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderRadius: 20, paddingHorizontal: 16, height: 60, marginBottom: 12, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.muted, marginTop: 10, marginBottom: 15, textTransform: 'uppercase' },
  bloodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  bloodItem: { width: (width - 90) / 4, height: 50, borderRadius: 15, backgroundColor: COLORS.inputBg, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#F1F5F9' },
  bloodItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  bloodText: { fontSize: 16, fontWeight: '800', color: COLORS.secondary },
  bloodTextActive: { color: 'white' },
  infoNote: { backgroundColor: '#FEF2F2', padding: 16, borderRadius: 16, marginVertical: 10 },
  infoNoteText: { color: COLORS.primary, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  nextBtn: { backgroundColor: COLORS.secondary, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.secondary, shadowOpacity: 0.2, shadowRadius: 15, elevation: 8, marginTop: 10 },
  nextBtnText: { color: 'white', fontSize: 18, fontWeight: '800', marginRight: 10 }
});

export default RegisterScreen;
