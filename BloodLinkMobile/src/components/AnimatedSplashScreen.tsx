import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, Easing } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

export function AnimatedSplashScreen({
  isAppReady,
  onAnimationComplete,
}: {
  isAppReady: boolean;
  onAnimationComplete: () => void;
}) {
  const [isAnimationComplete, setIsAnimationComplete] = useState(false);

  // Logo principal
  const opacity   = useRef(new Animated.Value(0)).current;
  const scale     = useRef(new Animated.Value(0.75)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  // Anneau décoratif qui pulse autour du logo
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const ringScale   = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // ─── Phase 1 : Entrée douce (900ms) ───────────────────────────────────
    // Le logo apparaît en fondu depuis le bas avec un effet de rebond léger
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.back(1.15)), // légère surélévation puis retour
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {

      // ─── Phase 2 : Respiration + anneau lumineux (1600ms) ───────────────
      // Le logo pulse doucement × 2 pendant qu'un anneau s'étend et disparaît
      Animated.parallel([
        // Micro-pulse du logo × 2
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.06, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.00, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.06, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.00, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
        // Anneau qui s'étend et s'efface (comme un battement de cœur)
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ringOpacity, { toValue: 0.5, duration: 300, useNativeDriver: true }),
            Animated.timing(ringScale,   { toValue: 1.5, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          ]),
          Animated.timing(ringOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      ]).start(() => {

        // ─── Phase 3 : Sortie gracieuse (800ms) ──────────────────────────
        // Le logo flotte vers le haut en s'effaçant élégamment
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 800,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -40,
            duration: 800,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.9,
            duration: 800,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(() => {
          setIsAnimationComplete(true);
          onAnimationComplete();
        });
      });
    });
  }, []);

  if (isAnimationComplete) {
    return null;
  }

  return (
    <View style={[StyleSheet.absoluteFill, styles.container]} pointerEvents="none">
      {/* Anneau décoratif (battement de cœur) */}
      <Animated.View
        style={[
          styles.ring,
          {
            opacity: ringOpacity,
            transform: [{ scale: ringScale }],
          },
        ]}
      />

      {/* Logo principal */}
      <Animated.Image
        source={require('../../assets/logo_app.png')}
        style={[
          styles.logo,
          {
            opacity,
            transform: [{ scale }, { translateY }],
          },
        ]}
        resizeMode="contain"
        onLoadEnd={async () => {
          // Masque le splash screen natif dès que notre image est prête
          await SplashScreen.hideAsync().catch(() => {});
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  ring: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: '#C0392B', // rouge BloodLink
  },
  logo: {
    width: 200,
    height: 200,
  },
});
