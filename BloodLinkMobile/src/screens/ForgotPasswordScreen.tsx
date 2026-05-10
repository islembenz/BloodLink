import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Animated, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, ArrowLeft, Send } from 'lucide-react-native';
import { resetPassword } from '../api/authService';

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  inputBg: '#F8FAFC'
};

const ForgotPasswordScreen: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, friction: 7, useNativeDriver: true })
    ]).start();
  }, []);

  const handleReset = async () => {
    if (!email) {
      Alert.alert("Erreur", "Veuillez entrer votre adresse email");
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Erreur", "Veuillez entrer une adresse email valide");
      return;
    }

    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);

    if (result.success) {
      setIsSent(true);
    } else {
      let errorMessage = result.error;
      if (errorMessage.includes('user-not-found')) {
        errorMessage = "Aucun utilisateur trouvé avec cet email.";
      } else if (errorMessage.includes('invalid-email')) {
        errorMessage = "L'adresse email est invalide.";
      }
      Alert.alert("Erreur", errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header avec bouton retour */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
          <ArrowLeft size={24} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.flex}
      >
        <View style={styles.content}>
          <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.iconCircle}>
              <Mail size={40} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Mot de passe oublié ?</Text>
            <Text style={styles.subtitle}>
              Entrez l'adresse email associée à votre compte et nous vous enverrons un lien pour réinitialiser votre mot de passe.
            </Text>
          </Animated.View>

          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {!isSent ? (
              <>
                <View style={styles.inputWrapper}>
                  <Mail size={20} color={COLORS.muted} style={styles.inputIcon} />
                  <TextInput 
                    placeholder="Votre adresse email"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={COLORS.muted}
                  />
                </View>

                <TouchableOpacity 
                  style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
                  activeOpacity={0.8} 
                  onPress={handleReset}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Text style={styles.submitBtnText}>Envoyer le lien</Text>
                      <Send size={18} color="white" />
                    </>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.successContainer}>
                <View style={styles.successIconWrapper}>
                  <Text style={styles.successEmoji}>✨</Text>
                </View>
                <Text style={styles.successTitle}>Email envoyé !</Text>
                <Text style={styles.successText}>
                  Si l'adresse <Text style={{fontWeight: 'bold', color: COLORS.secondary}}>{email}</Text> existe, vous recevrez un email avec les instructions. Pensez à vérifier vos spams.
                </Text>
                <TouchableOpacity 
                  style={styles.backToLoginBtn} 
                  activeOpacity={0.8} 
                  onPress={onBack}
                >
                  <Text style={styles.backToLoginText}>Retour à la connexion</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  topHeader: { paddingHorizontal: 25, paddingTop: 10 },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, paddingHorizontal: 30, paddingTop: 20 },
  header: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5, textAlign: 'center' },
  subtitle: { fontSize: 15, color: COLORS.muted, marginTop: 12, fontWeight: '500', textAlign: 'center', lineHeight: 22 },
  form: { width: '100%' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderRadius: 20, paddingHorizontal: 16, height: 64, marginBottom: 24, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },
  submitBtn: { backgroundColor: COLORS.primary, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
  submitBtnText: { color: 'white', fontSize: 16, fontWeight: '800', marginRight: 10 },
  successContainer: { alignItems: 'center', backgroundColor: '#F8FAFC', padding: 30, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  successIconWrapper: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  successEmoji: { fontSize: 24 },
  successTitle: { fontSize: 20, fontWeight: '800', color: COLORS.secondary, marginBottom: 8 },
  successText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  backToLoginBtn: { backgroundColor: COLORS.secondary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 16 },
  backToLoginText: { color: 'white', fontWeight: '700', fontSize: 14 }
});

export default ForgotPasswordScreen;
