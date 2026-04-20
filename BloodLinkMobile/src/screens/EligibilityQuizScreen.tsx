import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Animated, 
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, CheckCircle2, XCircle, Heart, Info } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  success: '#10B981',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B'
};

const QUESTIONS = [
  {
    id: 1,
    text: "Avez-vous plus de 18 ans et moins de 65 ans ?",
    info: "L'âge légal pour le don est compris entre 18 et 65 ans."
  },
  {
    id: 2,
    text: "Pesez-vous au moins 50 kg ?",
    info: "Un poids minimum est requis pour garantir la sécurité du donneur."
  },
  {
    id: 3,
    text: "Avez-vous fait un tatouage ou un piercing ces 4 derniers mois ?",
    info: "Un délai d'attente est nécessaire pour prévenir les risques infectieux."
  },
  {
    id: 4,
    text: "Avez-vous subi une intervention chirurgicale récemment ?",
    info: "Le corps a besoin de temps pour récupérer avant de redonner du sang."
  }
];

const EligibilityQuizScreen: React.FC<{ onComplete: (eligible: boolean) => void, onBack: () => void }> = ({ onComplete, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [showResult, setShowResult] = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;

  const handleAnswer = (val: boolean) => {
    const newAnswers = [...answers, val];
    setAnswers(newAnswers);

    if (currentIndex < QUESTIONS.length - 1) {
      Animated.timing(slideAnim, { toValue: -width * (currentIndex + 1), duration: 400, useNativeDriver: true }).start();
      setCurrentIndex(currentIndex + 1);
    } else {
      checkEligibility(newAnswers);
    }
  };

  const checkEligibility = (finalAnswers: boolean[]) => {
    // LOGIQUE DE VALIDATION :
    // Q1 (Âge) : Doit être OUI (true)
    // Q2 (Poids) : Doit être OUI (true)
    // Q3 (Tatouage) : Doit être NON (false) pour être éligible
    // Q4 (Chirurgie) : Doit être NON (false) pour être éligible
    
    const isAgeOk = finalAnswers[0] === true;
    const isWeightOk = finalAnswers[1] === true;
    const isTattooOk = finalAnswers[2] === false;
    const isSurgeryOk = finalAnswers[3] === false;

    const isEligible = isAgeOk && isWeightOk && isTattooOk && isSurgeryOk;
    
    setShowResult(true);
    // On attend un peu plus pour que l'utilisateur lise le résultat avant de rediriger
    setTimeout(() => onComplete(isEligible), 4000);
  };

  if (showResult) {
    const isEligible = answers[0] && answers[1] && !answers[2] && !answers[3];
    return (
      <View style={[styles.container, { backgroundColor: isEligible ? COLORS.success : COLORS.primary, justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="light-content" />
        <Animated.View style={styles.resultContent}>
          {isEligible ? <CheckCircle2 size={100} color="white" /> : <XCircle size={100} color="white" />}
          <Text style={styles.resultTitle}>{isEligible ? "Éligible !" : "Non Éligible"}</Text>
          <Text style={styles.resultSub}>
            {isEligible 
              ? "Félicitations, vous pouvez commencer à sauver des vies."
              : "Désolé, selon vos réponses, vous ne pouvez pas donner de sang pour le moment."}
          </Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
           <View style={[styles.progressBar, { width: `${((currentIndex + 1) / QUESTIONS.length) * 100}%` }]} />
        </View>
        <Text style={styles.counter}>{currentIndex + 1}/{QUESTIONS.length}</Text>
      </View>

      <View style={styles.quizWrapper}>
         <Animated.View style={[styles.questionSlider, { width: width * QUESTIONS.length, transform: [{ translateX: slideAnim }] }]}>
            {QUESTIONS.map((q, idx) => (
              <View key={q.id} style={styles.questionCard}>
                 <View style={styles.iconBox}>
                   <Heart size={40} color={COLORS.primary} fill={COLORS.primary + '20'} />
                 </View>
                 <Text style={styles.questionText}>{q.text}</Text>
                 
                 <View style={styles.infoBox}>
                   <Info size={18} color={COLORS.muted} style={{marginRight: 8}} />
                   <Text style={styles.infoText}>{q.info}</Text>
                 </View>
              </View>
            ))}
         </Animated.View>
      </View>

      <View style={styles.footer}>
         <TouchableOpacity style={[styles.choiceBtn, styles.btnNo]} onPress={() => handleAnswer(false)}>
            <Text style={styles.btnTextNo}>Non</Text>
         </TouchableOpacity>
         <TouchableOpacity style={[styles.choiceBtn, styles.btnYes]} onPress={() => handleAnswer(true)}>
            <Text style={styles.btnTextYes}>Oui</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', alignItems: 'center', padding: 20, justifyContent: 'space-between' },
  backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', elevation: 2 },
  progressContainer: { flex: 1, height: 6, backgroundColor: '#E2E8F0', marginHorizontal: 20, borderRadius: 3, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: COLORS.primary },
  counter: { fontSize: 14, fontWeight: '800', color: COLORS.secondary },

  quizWrapper: { flex: 1, overflow: 'hidden' },
  questionSlider: { flexDirection: 'row', flex: 1 },
  questionCard: { width: width, padding: 30, alignItems: 'center', justifyContent: 'center' },
  iconBox: { marginBottom: 30 },
  questionText: { fontSize: 24, fontWeight: '800', color: COLORS.secondary, textAlign: 'center', lineHeight: 32 },
  infoBox: { flexDirection: 'row', marginTop: 40, backgroundColor: 'white', padding: 16, borderRadius: 20, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#F1F5F9' },
  infoText: { fontSize: 13, color: COLORS.muted, flex: 1, fontWeight: '500' },

  footer: { flexDirection: 'row', padding: 30, gap: 20, paddingBottom: 50 },
  choiceBtn: { flex: 1, height: 70, borderRadius: 24, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  btnYes: { backgroundColor: COLORS.secondary },
  btnNo: { backgroundColor: 'white', borderWidth: 2, borderColor: '#E2E8F0' },
  btnTextYes: { color: 'white', fontSize: 20, fontWeight: '800' },
  btnTextNo: { color: COLORS.secondary, fontSize: 20, fontWeight: '800' },

  resultContent: { alignItems: 'center', padding: 40 },
  resultTitle: { color: 'white', fontSize: 32, fontWeight: '900', marginTop: 24 },
  resultSub: { color: 'rgba(255,255,255,0.8)', fontSize: 16, textAlign: 'center', marginTop: 12, lineHeight: 24 }
});

export default EligibilityQuizScreen;
