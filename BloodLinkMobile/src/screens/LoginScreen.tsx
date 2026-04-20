import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Dimensions, 
  Animated, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react-native';
import { loginUser } from '../api/authService';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  inputBg: '#F8FAFC'
};

const LoginScreen: React.FC<{ onLogin?: () => void, onGoToRegister?: () => void }> = ({ onLogin, onGoToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, friction: 7, useNativeDriver: true })
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    const result = await loginUser(email, password);
    setLoading(false);

    if (result.success) {
      onLogin?.();
    } else {
      Alert.alert("Erreur de connexion", result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.flex}
      >
        <View style={styles.content}>
          
          <View style={styles.circleDecor} />
          
          <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.logoCircle}>
              <View style={styles.bloodDrop}>
                <View style={styles.dropInner} />
              </View>
            </View>
            <Text style={styles.title}>BloodLink</Text>
            <Text style={styles.subtitle}>Connectez-vous pour sauver des vies</Text>
          </Animated.View>

          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.inputWrapper}>
              <Mail size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput 
                placeholder="Email"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={COLORS.muted}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Lock size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput 
                placeholder="Mot de passe"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor={COLORS.muted}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                {showPassword ? <EyeOff size={20} color={COLORS.muted} /> : <Eye size={20} color={COLORS.muted} />}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.loginBtn, loading && { opacity: 0.7 }]} 
              activeOpacity={0.8} 
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text style={styles.loginBtnText}>Se connecter</Text>
                  <ArrowRight size={20} color="white" />
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
            <Text style={styles.noAccountText}>nouveau sur l'application ?</Text>
            <TouchableOpacity onPress={onGoToRegister}>
              <Text style={styles.registerText}>CRÉER UN COMPTE</Text>
            </TouchableOpacity>
          </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  content: { flex: 1, padding: 30, justifyContent: 'center' },
  circleDecor: { position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: COLORS.primary + '08' },
  header: { alignItems: 'center', marginBottom: 50 },
  logoCircle: { width: 80, height: 80, borderRadius: 28, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  bloodDrop: { width: 34, height: 34, backgroundColor: COLORS.primary, borderRadius: 17, borderTopLeftRadius: 0, transform: [{ rotate: '-45deg' }], justifyContent: 'center', alignItems: 'center' },
  dropInner: { width: 10, height: 10, backgroundColor: 'white', borderRadius: 5, opacity: 0.3, position: 'absolute', top: 5, left: 5 },
  title: { fontSize: 32, fontWeight: '900', color: COLORS.secondary, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.muted, marginTop: 8, fontWeight: '500' },
  form: { width: '100%' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderRadius: 20, paddingHorizontal: 16, height: 64, marginBottom: 16, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: COLORS.text, fontWeight: '600' },
  eyeBtn: { padding: 10 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 30 },
  forgotText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  loginBtn: { backgroundColor: COLORS.primary, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
  loginBtnText: { color: 'white', fontSize: 18, fontWeight: '800', marginRight: 10 },
  footer: { marginTop: 50, alignItems: 'center' },
  noAccountText: { color: COLORS.muted, fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  registerText: { color: COLORS.secondary, fontWeight: '900', fontSize: 16, marginTop: 8 }
});

export default LoginScreen;
