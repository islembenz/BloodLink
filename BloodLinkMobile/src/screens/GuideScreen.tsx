import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useSettings } from '../context/SettingsContext';

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  text: '#1E293B',
  muted: '#64748B',
  white: '#FFFFFF',
  donor: '#10B981',
  requester: '#E63946'
};

export default function GuideScreen({ onBack }: { onBack: () => void }) {
  const { t } = useSettings();
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Icon name="chevron-left" size={32} color={COLORS.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('guide.headerTitle')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.intro}>{t('guide.intro')}</Text>

        {/* SECTION DONNEUR */}
        <View style={styles.sectionCard}>
          <View style={[styles.sectionHeader, { backgroundColor: COLORS.donor }]}>
            <Icon name="heart-settings" size={24} color="white" />
            <Text style={styles.sectionTitle}>{t('guide.donorSection.title')}</Text>
          </View>
          
          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
            <Text style={styles.stepText}>{t('guide.donorSection.step1')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
            <Text style={styles.stepText}>{t('guide.donorSection.step2')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
            <Text style={styles.stepText}>{t('guide.donorSection.step3')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>4</Text></View>
            <Text style={styles.stepText}>{t('guide.donorSection.step4')}</Text>
          </View>
        </View>

        {/* SECTION DEMANDEUR */}
        <View style={styles.sectionCard}>
          <View style={[styles.sectionHeader, { backgroundColor: COLORS.requester }]}>
            <Icon name="hand-heart" size={24} color="white" />
            <Text style={styles.sectionTitle}>{t('guide.requesterSection.title')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
            <Text style={styles.stepText}>{t('guide.requesterSection.step1')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
            <Text style={styles.stepText}>{t('guide.requesterSection.step2')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
            <Text style={styles.stepText}>{t('guide.requesterSection.step3')}</Text>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>4</Text></View>
            <Text style={styles.stepText}>{t('guide.requesterSection.step4')}</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#EEE' },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.secondary, marginLeft: 10 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 16, color: COLORS.text, marginBottom: 25, lineHeight: 24, textAlign: 'center' },
  sectionCard: { backgroundColor: 'white', borderRadius: 20, overflow: 'hidden', marginBottom: 30, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', padding: 15, gap: 10 },
  sectionTitle: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  step: { flexDirection: 'row', padding: 20, alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  stepNumber: { 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    backgroundColor: COLORS.secondary, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 15,
    marginTop: 2
  },
  stepNumberText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  stepText: { flex: 1, fontSize: 15, color: COLORS.text, lineHeight: 22 },
  bold: { fontWeight: 'bold', color: COLORS.primary },
});