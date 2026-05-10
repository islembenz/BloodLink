import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar, 
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useSettings } from '../context/SettingsContext';

// --- CONFIGURATION DES COULEURS ---
const COLORS = { 
  primary: '#E63946', 
  secondary: '#1D3557', 
  background: '#FFFFFF', 
  cardBg: '#F8F9FA',
  text: '#1E293B', 
  muted: '#64748B',
  white: '#FFFFFF'
};

// Activation de l'animation Layout pour Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}


const FAQ_DATA = [
  {
    id: 'preconditions',
    catKey: "faq.cat.preconditions",
    icon: "account-check-outline",
    questions: [
      { qKey: "faq.q.ageWeight", aKey: "faq.a.ageWeight" },
      { qKey: "faq.q.frequency", aKey: "faq.a.frequency" },
      { qKey: "faq.q.delayBetweenDonations", aKey: "faq.a.delayBetweenDonations" },
      { qKey: "faq.q.medication", aKey: "faq.a.medication" },
      { qKey: "faq.q.tattoosPiercings", aKey: "faq.a.tattoosPiercings" },
      { qKey: "faq.q.surgery", aKey: "faq.a.surgery" }
    ]
  },
  {
    id: 'hygiene',
    catKey: "faq.cat.hygiene",
    icon: "shield-check-outline",
    questions: [
      { qKey: "faq.q.hygieneRespected", aKey: "faq.a.hygieneRespected" },
      { qKey: "faq.q.disinfection", aKey: "faq.a.disinfection" },
      { qKey: "faq.q.diseaseRisk", aKey: "faq.a.diseaseRisk" }
    ]
  },
  {
    id: 'preparation',
    catKey: "faq.cat.preparation",
    icon: "clipboard-check-outline",
    questions: [
      { qKey: "faq.q.fasting", aKey: "faq.a.fasting" },
      { qKey: "faq.q.whatToDrink", aKey: "faq.a.whatToDrink" },
      { qKey: "faq.q.anemiaCheck", aKey: "faq.a.anemiaCheck" },
      { qKey: "faq.q.documents", aKey: "faq.a.documents" },
      { qKey: "faq.q.healthDoubt", aKey: "faq.a.healthDoubt" },
      { qKey: "faq.q.fear", aKey: "faq.a.fear" }
    ]
  },
  {
    id: 'post_after',
    catKey: "faq.cat.postAfter",
    icon: "bandage",
    questions: [
      { qKey: "faq.q.afterDonation", aKey: "faq.a.afterDonation" },
      { qKey: "faq.q.armPrecautions", aKey: "faq.a.armPrecautions" },
      { qKey: "faq.q.sport", aKey: "faq.a.sport" }
    ]
  },
  {
    id: 'why',
    catKey: "faq.cat.whyDonate",
    icon: "heart-multiple-outline",
    questions: [
      { qKey: "faq.q.bloodPurpose", aKey: "faq.a.bloodPurpose" },
      { qKey: "faq.q.whyYou", aKey: "faq.a.whyYou" },
      { qKey: "faq.q.benefitsForMe", aKey: "faq.a.benefitsForMe" }
    ]
  },
  {
    id: 'travel',
    catKey: "faq.cat.travel",
    icon: "airplane",
    questions: [
      { qKey: "faq.q.afterTravel", aKey: "faq.a.afterTravel" },
      { qKey: "faq.q.riskZoneDelay", aKey: "faq.a.riskZoneDelay" },
      { qKey: "faq.q.whyTravelDelays", aKey: "faq.a.whyTravelDelays" },
      { qKey: "faq.q.travelProblem", aKey: "faq.a.travelProblem" }
    ]
  }
];
interface FAQScreenProps {
  onBack: () => void;
  onOpenChat: () => void;
}

export default function FAQScreen({ onBack, onOpenChat }: FAQScreenProps) {
  const { t } = useSettings();
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [openQ, setOpenQ] = useState<string | null>(null);

  const toggleQuestion = (id: string) => {
    // Utilisation d'une animation plus courte (150ms) pour éviter l'impression de latence
    LayoutAnimation.configureNext({
      duration: 150,
      update: { type: 'easeInEaseOut' },
      create: { type: 'easeInEaseOut', property: 'opacity' },
      delete: { type: 'easeInEaseOut', property: 'opacity' },
    });
    setOpenQ(openQ === id ? null : id);
  };

  const toggleCategory = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveCat(activeCat === id ? null : id);
    setOpenQ(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Icon name="chevron-left" size={32} color={COLORS.secondary}/>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('faq.headerTitle')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.introText}>{t('faq.introText')}</Text>

        {FAQ_DATA.map((section) => (
          <View key={section.id} style={styles.categoryWrapper}>
            <TouchableOpacity 
              style={[styles.categoryHeader, activeCat === section.id && styles.activeCategoryHeader]} 
              onPress={() => toggleCategory(section.id)}
            >
              <View style={styles.catTitleRow}>
                <Icon name={section.icon as any} size={24} color={activeCat === section.id ? 'white' : COLORS.primary} />
                <Text style={[styles.catTitle, activeCat === section.id && { color: 'white' }]}>{section.catKey ? t(section.catKey) : (section.cat || '')}</Text>
              </View>
              <Icon name={activeCat === section.id ? "chevron-up" : "chevron-right"} size={24} color={activeCat === section.id ? 'white' : COLORS.muted} />
            </TouchableOpacity>

            {activeCat === section.id && (
              <View style={styles.questionsList}>
                {section.questions.map((item, qIdx) => {
                  const qId = `${section.id}-${qIdx}`;
                  const isOpen = openQ === qId;
                  return (
                    <TouchableOpacity 
                      key={qIdx} 
                      style={[styles.questionCard, isOpen && styles.openQuestionCard]} 
                      onPress={() => toggleQuestion(qId)}
                    >
                      <View style={styles.qRow}>
                        <Text style={[styles.qText, isOpen && { color: COLORS.primary }]}>{item.qKey ? t(item.qKey) : (item.q || '')}</Text>
                        <Icon name={isOpen ? "minus" : "plus"} size={20} color={isOpen ? COLORS.primary : COLORS.muted}/>
                      </View>
                      {isOpen && (
                        <View style={styles.aWrapper}>
                          <Text style={styles.aText}>{item.aKey ? t(item.aKey) : (item.a || '')}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ))}
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#EEE' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.secondary, marginLeft: 10 },
  scrollContent: { padding: 20, paddingBottom: 150 },
  introText: { fontSize: 15, color: COLORS.muted, marginBottom: 20 },
  categoryWrapper: { marginBottom: 12 },
  categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 18, backgroundColor: COLORS.cardBg, borderRadius: 15 },
  activeCategoryHeader: { backgroundColor: COLORS.secondary },
  catTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  catTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.secondary },
  questionsList: { marginTop: 10 },
  questionCard: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  openQuestionCard: { backgroundColor: '#FFF5F5' },
  qRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qText: { fontSize: 14, fontWeight: '600', color: COLORS.secondary, flex: 1 },
  aWrapper: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#EEE' },
  aText: { fontSize: 14, color: COLORS.muted, lineHeight: 20 },
});