import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Dimensions, 
  Animated,
  StatusBar 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  text: '#1E293B',
  muted: '#64748B',
  white: '#FFFFFF'
};

const DATA = [
  {
    id: '1',
    title: 'Bienvenue sur BloodLink',
    description: 'Sauver des vies commence ici. Rejoignez une communauté solidaire.',
    icon: 'water',
    color: '#E63946'
  },
  {
    id: '2',
    title: 'Trouvez des Donneurs',
    description: 'Localisez les centres et répondez aux urgences en temps réel autour de vous.',
    icon: 'map-marker-radius',
    color: '#457B9D'
  },
  {
    id: '3',
    title: 'Devenez un Héros',
    description: 'Gagnez des badges, suivez votre impact et devenez une légende du don.',
    icon: 'medal',
    color: '#1D3557'
  }
];

export default function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem('@hasSeenOnboarding', 'true');
      onFinish();
    } catch (err) {
      console.log('Error saving onboarding state:', err);
      onFinish();
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.slide}>
      <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
        <Icon name={item.icon} size={100} color={item.color} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <FlatList
        data={DATA}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={slidesRef}
      />

      <View style={styles.footer}>
        {/* Paginator */}
        <View style={styles.paginator}>
          {DATA.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 20, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View 
                key={i.toString()} 
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: COLORS.primary }]} 
              />
            );
          })}
        </View>

        {currentIndex === DATA.length - 1 ? (
          <TouchableOpacity style={styles.button} onPress={completeOnboarding}>
            <Text style={styles.buttonText}>C'est parti !</Text>
            <Icon name="arrow-right" size={20} color="white" />
          </TouchableOpacity>
        ) : (
          <View style={{ height: 64 }} /> // Placeholder pour garder l'alignement
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  slide: { width, alignItems: 'center', justifyContent: 'center', padding: 40 },
  iconContainer: { 
    width: 200, 
    height: 200, 
    borderRadius: 100, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 40 
  },
  textContainer: { alignItems: 'center' },
  title: { 
    fontSize: 28, 
    fontWeight: '900', 
    color: COLORS.secondary, 
    textAlign: 'center', 
    marginBottom: 15,
    letterSpacing: -0.5
  },
  description: { 
    fontSize: 16, 
    color: COLORS.muted, 
    textAlign: 'center', 
    lineHeight: 24,
    paddingHorizontal: 20
  },
  footer: { paddingHorizontal: 40, paddingBottom: 50 },
  paginator: { flexDirection: 'row', height: 64, justifyContent: 'center', alignItems: 'center' },
  dot: { height: 10, borderRadius: 5, marginHorizontal: 8 },
  button: { 
    backgroundColor: COLORS.primary, 
    height: 64, 
    borderRadius: 20, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 15
  },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '800', marginRight: 10 }
});