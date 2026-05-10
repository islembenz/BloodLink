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
import { sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../api/firebaseConfig';
import { useSettings } from '../context/SettingsContext';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  inputBg: '#F8FAFC'
};

const LoginScreen: React.FC<{ onLogin?: () => void, onGoToRegister?: () => void, onGoToForgotPassword?: () => void }> = ({ onLogin, onGoToRegister, onGoToForgotPassword }) => {
  const { t, colors } = useSettings();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const dropAnim = useRef(new Animated.Value(-80)).current;
  const dropScale = useRef(new Animated.Value(0.5)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Blood drop falling animation
    Animated.sequence([
      Animated.parallel([
        Animated.spring(dropAnim, { toValue: 0, tension: 12, friction: 5, useNativeDriver: true }),
        Animated.spring(dropScale, { toValue: 1, tension: 14, friction: 6, useNativeDriver: true }),
      ]),
    ]).start(() => {
      // Subtle pulse loop after landing
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    });

    // Form fade in (slightly delayed)
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, friction: 7, useNativeDriver: true })
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t('error'), t('login.error.empty') || "Veuillez remplir tous les champs");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert(t('error'), t('login.error.invalidEmail') || 'Email invalide');
      return;
    }

    setLoading(true);
    const result = await loginUser(email, password);
    setLoading(false);

    if (result.success && result.user) {
      onLogin?.();
    } else {
      Alert.alert(t('login.error.title'), result.error || t('error'));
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

          <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.circleDecor} />
            <Animated.View style={[styles.logoCircle, { transform: [{ translateY: dropAnim }, { scale: Animated.multiply(dropScale, pulseAnim) }] }]}>
              <View style={styles.bloodDrop}>
                <View style={styles.dropInner} />
              </View>
            </Animated.View>
            <Text style={styles.title}>BloodLink</Text>
            <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
          </Animated.View>

          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.inputWrapper}>
              <Mail size={20} color={COLORS.muted} style={styles.inputIcon} />
              <TextInput 
                placeholder={t('login.email')}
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
                placeholder={t('login.password')}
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

            <TouchableOpacity style={styles.forgotBtn} onPress={onGoToForgotPassword}>
              <Text style={styles.forgotText}>{t('login.forgotPassword')}</Text>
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
                  <Text style={styles.loginBtnText}>{t('login.button')}</Text>
                  <ArrowRight size={20} color="white" />
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
            <Text style={styles.noAccountText}>{t('login.footerText')}</Text>
            <TouchableOpacity onPress={onGoToRegister}>
              <Text style={styles.registerText}>{t('login.register')}</Text>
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
  circleDecor: { position: 'absolute', top: -45, width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.primary + '0D', borderWidth: 1, borderColor: COLORS.primary + '08' },
  header: { alignItems: 'center', marginBottom: 50 },
  logoCircle: { width: 90, height: 90, borderRadius: 30, backgroundColor: COLORS.primary + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20, shadowColor: COLORS.primary, shadowOpacity: 0.15, shadowRadius: 20, elevation: 5 },
  bloodDrop: { width: 38, height: 38, backgroundColor: COLORS.primary, borderRadius: 19, borderTopLeftRadius: 2, transform: [{ rotate: '45deg' }], justifyContent: 'center', alignItems: 'center' },
  dropInner: { width: 12, height: 12, backgroundColor: 'white', borderRadius: 6, opacity: 0.35, position: 'absolute', top: 8, left: 8 },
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
