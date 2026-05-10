import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Switch,
  Alert,
  Dimensions,
  Modal,
  ActivityIndicator,
  Image,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  Phone,
  Droplet,
  Mail,
  Lock,
  Bell,
  Camera,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons'; // Import pour l'icône FAQ
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { auth, db, storage } from '../api/firebaseConfig';
import { doc, onSnapshot, updateDoc, getDocs, collectionGroup, query, where, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, uploadString } from 'firebase/storage';
import { updateProfile, updateEmail } from 'firebase/auth';
import { resetPassword, changePassword } from '../api/authService';
import { useSettings } from '../context/SettingsContext';

// ── Badges data ───────────────────────────────────────────────────────────────
const BADGES = [
  { name: 'Premier Pas', level: 'Niveau 1', target: 1, icon: 'medal', color: '#F59E0B' }, // Ambre
  { name: 'Donneur Régulier', level: 'Niveau 2', target: 3, icon: 'heart', color: '#FB7185' }, // Rose
  { name: 'Héros BloodLink', level: 'Niveau 3', target: 5, icon: 'shield-star', color: '#3B82F6' }, // Bleu
  { name: 'Ange de Vie', level: 'Niveau 4', target: 10, icon: 'star', color: '#A855F7' }, // Violet
  { name: 'Source Vitale', level: 'Niveau 5', target: 15, icon: 'lightning-bolt', color: '#10B981' }, // Émeraude
  { name: 'Gardien du Sang', level: 'Niveau 6', target: 20, icon: 'target', color: '#6366F1' }, // Indigo
  { name: 'Champion du Don', level: 'Niveau 7', target: 35, icon: 'pulse', color: '#F97316' }, // Orange
  { name: 'Légende Suprême', level: 'Niveau 8', target: 50, icon: 'check-decagram', color: '#E63946' }, // Rouge BloodLink
  { name: 'Héros National', level: 'Niveau 9', target: 75, icon: 'trophy-variant', color: '#0EA5E9' }, // Ciel
  { name: 'Immortalité', level: 'Niveau 10', target: 100, icon: 'crown', color: '#7C3AED' }, // Grape
];

// ── Legal data ────────────────────────────────────────────────────────────────
interface LegalItem {
  label: string;
  onPress?: () => void;
  content?: string[];
}

const LEGAL_ITEMS: LegalItem[] = [
  {
    label: 'Mentions légales',
    content: [
      "Tout le contenu (textes, logos, design, icônes) est la propriété exclusive de l'équipe BloodLink. Toute reproduction, même partielle, est interdite sans autorisation préalable.",
      "BloodLink est une plateforme de mise en relation. Les informations fournies (FAQ, quiz) ne remplacent en aucun cas un avis médical professionnel. En cas d'urgence, contactez directement les services de secours (190).",
      "Conformément à la protection des données personnelles (RGPD / Loi Algérienne), vos informations de santé ne sont utilisées que pour le bon fonctionnement de l'application et ne sont jamais partagées avec des tiers."
    ]
  },
  {
    label: 'Politique de confidentialité',
    content: [
      "Conformément à la Loi n° 18-07 de la législation algérienne, BloodLink s'engage à protéger l'anonymat de vos données médicales et à vous garantir un droit d'accès, de modification et de suppression de vos données.",
      "1. Collecte : Nous enregistrons votre nom, email et groupe sanguin pour faciliter les dons.",
      "2. Sécurité : Vos données sont stockées sur des serveurs sécurisés (Firebase Google).",
      "3. Partage : Seules les informations nécessaires sont partagées lors d'une mise en relation pour un don.",
      "4. Vos droits : Vous disposez d'un droit d'accès et de suppression totale de vos données sur simple demande conformément à la Loi 18-07."
    ]
  },
  {
    label: "Conditions d'utilisation",
    content: [
      "Charte d'Honneur : En utilisant BloodLink, vous vous engagez à respecter les règles suivantes :",
      "1. HONNÊTETÉ : Ne jamais créer de fausse demande. Vous jurez sur l'honneur que chaque appel à l'aide est réel et critique.",
      "2. GRATUITÉ : Le don de sang est un acte bénévole. Toute demande d'argent (vente de sang) est strictement interdite par la loi et par l'application.",
      "3. TOLÉRANCE ZÉRO : Tout comportement suspect, arnaque ou harcèlement entraînera un BANNISSEMENT IMMÉDIAT et définitif de votre compte.",
      "4. SÉRIEUX : Cette application est un outil médical sérieux. Respectez les donneurs comme vous aimeriez être respecté."
    ]
  },
];

// ── LegalCard (inline) ───────────────────────────────────────────────────────
const LegalCard: React.FC = () => {
  const { t } = useSettings();
  const [selectedLegal, setSelectedLegal] = useState<LegalItem | null>(null);

  return (
    <View>
      <View style={legalStyles.listCard}>
        {LEGAL_ITEMS.map((item: LegalItem, index: number) => (
          <View key={`legal-${index}`}>
            <TouchableOpacity
              style={legalStyles.listItem}
              onPress={() => item.content ? setSelectedLegal(item) : item.onPress?.()}
              activeOpacity={0.7}
            >
              <Text style={legalStyles.listItemText}>{t(item.label)}</Text>
              <Feather name="chevron-right" size={20} color="#6B7280" />
            </TouchableOpacity>
            {index < LEGAL_ITEMS.length - 1 && (
              <View style={legalStyles.divider} />
            )}
          </View>
        ))}
      </View>

      {/* Modal pour afficher le contenu légal énuméré */}
      <Modal
        visible={!!selectedLegal}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedLegal(null)}
      >
        <View style={legalStyles.modalOverlay}>
          <View style={legalStyles.modalContent}>
            <Text style={legalStyles.modalTitle}>{t(selectedLegal?.label || '')}</Text>
            <ScrollView style={legalStyles.enumScrollView}>
              {selectedLegal?.content?.map((text, idx) => (
                <View key={idx} style={legalStyles.enumRow}>
                  <Text style={legalStyles.bullet}>•</Text>
                  <Text style={legalStyles.enumText}>{text}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={legalStyles.closeBtn}
              onPress={() => setSelectedLegal(null)}
            >
              <Text style={legalStyles.closeBtnText}>{t('legal.close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ── BadgesCard (inline) ───────────────────────────────────────────────────────
const BadgesCard: React.FC<{ score: number }> = ({ score }) => {
  const { colors, t } = useSettings();
  const [selectedBadge, setSelectedBadge] = useState<any>(null);

  return (
    <View style={[badgeStyles.card, { backgroundColor: colors?.cardBg || '#FFFFFF' }]}>
      <View style={badgeStyles.cardHeader}>
        <View style={badgeStyles.titleRow}>
          <Feather name="award" size={18} color={colors?.text || "#111827"} style={{ marginRight: 8 }} />
          <Text style={[badgeStyles.cardTitle, { color: colors?.secondary }]}>{t('profile.badges') || 'Badges débloqués'}</Text>
        </View>
        <Text style={{ fontSize: 12, color: colors?.muted }}>{score} {t('profile.points') || 'point(s)'}</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={badgeStyles.grid}
      >
        {BADGES.map((b, i) => (
          <TouchableOpacity
            key={`badge-${i}`}
            style={[
              badgeStyles.cell,
              {
                backgroundColor: score >= b.target ? b.color : '#CBD5E1',
                opacity: score >= b.target ? 1 : 0.5
              }
            ]}
            onPress={() => setSelectedBadge(b)}
          >
            <Icon name={b.icon as any} size={28} color="white" />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Modal pour le détail du badge (Titre en rouge) */}
      <Modal visible={!!selectedBadge} transparent animationType="fade">
        <View style={badgeStyles.modalOverlay}>
          <View style={badgeStyles.modalContent}>
            <View style={[badgeStyles.modalIconCircle, { backgroundColor: selectedBadge?.color + '20' }]}>
              <Icon name={selectedBadge?.icon} size={40} color={selectedBadge?.color} />
            </View>
            <Text style={[badgeStyles.modalTitle, { color: selectedBadge?.color }]}>{selectedBadge?.level} : {selectedBadge?.name}</Text>
            <Text style={badgeStyles.modalBody}>
              Objectif : {selectedBadge?.target} point(s).{"\n"}
              Votre progression : {score}/{selectedBadge?.target}
            </Text>
            <TouchableOpacity onPress={() => setSelectedBadge(null)} style={badgeStyles.modalCloseBtn}>
              <Text style={badgeStyles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC',
  danger: '#EF4444'
};

export default function ProfileScreen({ onLogout, onOpenFAQ }: { onLogout?: () => void, onOpenFAQ?: () => void }) {
  const { theme, toggleTheme, language, changeLanguage, colors, t } = useSettings();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  // Password Change State
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [isAvatarModalVisible, setIsAvatarModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Edit Profile State
  const [isEditProfileModalVisible, setIsEditProfileModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '', city: '', email: '' });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const handleOpenEditProfile = () => {
    setEditForm({
      fullName: userData?.fullName || '',
      phone: userData?.phone || userData?.phoneNumber || '',
      city: userData?.city || '',
      email: userData?.email || auth.currentUser?.email || ''
    });
    setIsEditProfileModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!auth.currentUser) return;

    // Email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(editForm.email.trim())) {
        Alert.alert(language === 'fr' ? "Erreur" : "Error", language === 'fr' ? "Veuillez entrer une adresse email valide." : "Please enter a valid email address.");
        return;
    }

    try {
        setIsSavingProfile(true);

        if (editForm.email.trim() !== auth.currentUser.email) {
            await updateEmail(auth.currentUser, editForm.email.trim());
        }

        await updateDoc(doc(db, "users", auth.currentUser.uid), {
            fullName: editForm.fullName,
            phone: editForm.phone,
            city: editForm.city,
            email: editForm.email.trim()
        });
        Alert.alert(language === 'fr' ? "Succès" : "Success", language === 'fr' ? "Vos informations ont été mises à jour." : "Your info has been updated.");
        setIsEditProfileModalVisible(false);
    } catch (error: any) {
        if (error.code === 'auth/requires-recent-login') {
            Alert.alert(language === 'fr' ? "Erreur de sécurité" : "Security Error", language === 'fr' ? "Veuillez vous reconnecter pour modifier votre adresse email." : "Please log in again to change your email.");
        } else {
            Alert.alert(language === 'fr' ? "Erreur" : "Error", language === 'fr' ? "Impossible de mettre à jour le profil." : "Could not update profile.");
        }
    } finally {
        setIsSavingProfile(false);
    }
  };


  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
        setLoading(false);
      }, (error) => {
        console.log("Error profile snapshot:", error);
        setLoading(false);
      });

      // --- CALCUL AUTOMATIQUE DES STATS ---
      (async () => {
        try {
          const qDonations = query(
            collectionGroup(db, 'acceptances'),
            where('donorId', '==', user.uid)
          );
          const snap = await getDocs(qDonations);

          let totalDons = 0;
          let totalSauves = 0;
          let totalScore = 0;


          // Parcourir les acceptations pour calculer les stats
          for (const acceptanceDoc of snap.docs) {
            const requestRef = acceptanceDoc.ref.parent.parent;
            if (requestRef) {
              const d = await getDoc(requestRef);
              const acceptanceData = acceptanceDoc.data();

              // Un don est compté s'il est Validé (QR scan) OU si la demande est COMPLETED
              if (acceptanceData.status === 'Validé' || (d.exists() && d.data().status === 'COMPLETED')) {
                totalDons += 1;
                const urgency = d.exists() ? (d.data().urgency || 'NORMAL') : 'NORMAL';

                // +1 Vie Sauvée si l'urgence était URGENT
                if (urgency === 'URGENT') totalSauves += 1;

                // Score dynamique : Urgent (5), Moderate (3), Normal (1)
                if (urgency === 'URGENT') totalScore += 5;
                else if (urgency === 'MODERATE') totalScore += 3;
                else totalScore += 1;
              }
            }
          }

          // Récupérer les données actuelles depuis Firestore pour éviter les problèmes de fermeture (closure)
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const currentData = userDoc.data();

            // Mise à jour uniquement si nécessaire
            if (
              totalDons !== currentData.donationCount ||
              totalSauves !== currentData.livesSaved ||
              totalScore !== currentData.score
            ) {
              await updateDoc(doc(db, "users", user.uid), {
                donationCount: totalDons,
                livesSaved: totalSauves,
                score: totalScore
              });
            }
          }
        } catch (e) {
          console.error("Erreur calcul stats:", e);
        }
      })();

      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const confirmLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Se déconnecter", onPress: onLogout, style: "destructive" }
      ]
    );
  };

  const handleSelectProfileImage = () => {
    Alert.alert(
      "Photo de profil",
      "Personnalisez votre compte BloodLink",
      [
        { text: "Choisir un avatar BloodLink", onPress: () => setIsAvatarModalVisible(true) },
        { text: "Annuler", style: "cancel" }
      ]
    );
  };

  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission refusée", "Nous avons besoin de l'accès à la galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      uploadImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission refusée", "Nous avons besoin de l'accès à la caméra.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    if (!auth.currentUser) return;
    try {
      setUploadingImage(true);

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const storageRef = ref(storage, `profile_pictures/${auth.currentUser.uid}.jpg`);
      await uploadBytes(storageRef, uint8Array, { contentType: 'image/jpeg' });
      const downloadURL = await getDownloadURL(storageRef);

      await updateProfile(auth.currentUser, { photoURL: downloadURL });

      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, { photoURL: downloadURL });

    } catch (error: any) {
      console.error("Error uploading image:", error);
      Alert.alert(
        "Erreur Firebase",
        `Code: ${error?.code}\nMessage: ${error?.message}\nDétails: ${JSON.stringify(error?.customData || {})}`
      );
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const handlePasswordReset = () => {
    setIsPasswordModalVisible(true);
  };

  const handleConfirmPasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert("Erreur", "Le nouveau mot de passe et sa confirmation ne correspondent pas.");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Erreur", "Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    try {
      setIsChangingPassword(true);
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        Alert.alert("Succès", "Votre mot de passe a été modifié avec succès.");
        setIsPasswordModalVisible(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        Alert.alert("Erreur", res.error || "Impossible de modifier le mot de passe.");
      }
    } catch (error) {
      Alert.alert("Erreur", "Une erreur inattendue est survenue.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleToggleContact = async (field: string, value: boolean) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        [field]: value
      });
    } catch (error) {
      Alert.alert("Erreur", "Impossible de mettre à jour vos préférences.");
    }
  };

  const handleToggleGender = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const newGender = userData?.gender === 'Homme' ? 'Femme' : 'Homme';
    try {
      await updateDoc(doc(db, "users", user.uid), {
        gender: newGender
      });
    } catch (error) {
      Alert.alert("Erreur", "Impossible de mettre à jour le sexe.");
    }
  };

  const handleSelectAvatar = async (seed: string) => {
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/png?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&mouth[]=smile`;
    setIsAvatarModalVisible(false);
    
    if (!auth.currentUser) return;
    try {
      setUploadingImage(true);
      await updateProfile(auth.currentUser, { photoURL: avatarUrl });
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, { photoURL: avatarUrl });
      Alert.alert("Succès", "Votre nouvel avatar a été enregistré !");
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'enregistrer l'avatar.");
    } finally {
      setUploadingImage(false);
    }
  };

  const AVATAR_PRESETS = [
    // Hommes
    'James', 'Liam', 'Noah', 'Jack', 'Oliver', 'Leo',
    // Femmes
    'Sarah', 'Emma', 'Olivia', 'Sophia', 'Mia', 'Chloe'
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header Premium */}
        <View style={styles.header}>
          <View style={styles.profileBox}>
            <View style={styles.imageWrapper}>
              <View style={styles.placeholderImg}>
                {userData?.photoURL ? (
                  <Image source={{ uri: userData.photoURL }} style={{ width: 100, height: 100, borderRadius: 34 }} />
                ) : (
                  <Image 
                    source={{ uri: `https://api.dicebear.com/7.x/avataaars/png?seed=${userData?.fullName || 'User'}_${userData?.gender === 'Femme' ? 'female' : 'male'}&backgroundColor=b6e3f4,c0aede,d1d4f9` }} 
                    style={{ width: 100, height: 100, borderRadius: 34 }} 
                  />
                )}
                {uploadingImage && (
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.7)', justifyContent: 'center', alignItems: 'center', borderRadius: 34 }]}>
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.editImgBtn} onPress={handleSelectProfileImage}>
                <Camera size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{userData?.fullName || 'Utilisateur'}</Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>
                🔥 {BADGES.slice().reverse().find(b => (userData?.score || 0) >= b.target)?.level || 'NIVEAU 1'} • {BADGES.slice().reverse().find(b => (userData?.score || 0) >= b.target)?.name?.toUpperCase() || 'SAUVEUR'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{userData?.donationCount || 0}</Text>
              <Text style={styles.statLabel}>{t('history.tab.donations')}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{userData?.livesSaved || 0}</Text>
              <Text style={styles.statLabel}>{t('stats.livesSaved')}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{userData?.score || 0}</Text>
              <Text style={styles.statLabel}>{t('profile.score')}</Text>
            </View>
          </View>

          <Text style={styles.sectionHeader}>{t('profile.personalInfo')}</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.cardBg }]}>
            <View style={styles.infoRow}>
              <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                <Droplet size={20} color={colors.primary} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.inputLabel}>{t('profile.bloodType')}</Text>
                <Text style={[styles.inputValue, { color: colors.secondary }]}>{userData?.bloodType || '?'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={[styles.iconBox, { backgroundColor: colors.secondary + '15' }]}>
                <Mail size={20} color={colors.secondary} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.inputLabel}>{t('profile.email')}</Text>
                <Text style={[styles.inputValue, { color: colors.secondary }]}>{userData?.email || 'N/A'}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Icon name="gender-male-female" size={20} color={colors.secondary} />
              </View>
              <View style={styles.infoText}>
                <Text style={styles.inputLabel}>{t('profile.gender')}</Text>
                <TouchableOpacity onPress={handleToggleGender}>
                  <Text style={[styles.inputValue, { color: colors.secondary }]}>{userData?.gender || t('profile.unspecified')} {t('profile.changeGender')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Removed dynamic score passing to BadgesCard as inline components need to be fully refactored, just keeping the default style for now */}
          <BadgesCard score={userData?.score || 0} />

          <Text style={styles.sectionHeader}>{t('profile.settings')}</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.cardBg }]}>
            {/* Langue */}
            <View style={styles.menuItem}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Feather name="globe" size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.language')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => changeLanguage('fr')} style={{ padding: 5 }}>
                  <Text style={{ fontWeight: language === 'fr' ? 'bold' : 'normal', color: language === 'fr' ? colors.primary : colors.muted }}>FR</Text>
                </TouchableOpacity>
                <Text style={{ color: colors.muted, marginHorizontal: 5 }}>|</Text>
                <TouchableOpacity onPress={() => changeLanguage('en')} style={{ padding: 5 }}>
                  <Text style={{ fontWeight: language === 'en' ? 'bold' : 'normal', color: language === 'en' ? colors.primary : colors.muted }}>EN</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Gérer mon compte */}
            <TouchableOpacity style={styles.menuItem} onPress={handleOpenEditProfile}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <User size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{language === 'fr' ? 'Gérer mon compte' : 'Manage Account'}</Text>
              <ChevronRight size={18} color={colors.muted} />
            </TouchableOpacity>

            {/* Mode Sombre */}
            <View style={styles.menuItem}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Feather name={theme === 'dark' ? 'moon' : 'sun'} size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.darkMode')}</Text>
              <Switch
                value={theme === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: "#E2E8F0", true: colors.primary }}
                thumbColor="white"
              />
            </View>

            <TouchableOpacity style={styles.menuItem} onPress={handlePasswordReset}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Lock size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.changePassword')}</Text>
              <ChevronRight size={18} color={colors.muted} />
            </TouchableOpacity>

            <View style={styles.menuItem}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Bell size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.notifications')}</Text>
              <Switch
                value={isNotificationsEnabled}
                onValueChange={setIsNotificationsEnabled}
                trackColor={{ false: "#E2E8F0", true: colors.primary }}
                thumbColor="white"
              />
            </View>

            <View style={styles.menuItem}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Phone size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.allowCalls')}</Text>
              <Switch
                value={userData?.allowCalls ?? true}
                onValueChange={(val) => handleToggleContact('allowCalls', val)}
                trackColor={{ false: "#E2E8F0", true: colors.primary }}
                thumbColor="white"
              />
            </View>

            <View style={[styles.menuItem, { borderBottomWidth: 0 }]}>
              <View style={[styles.iconBox, { backgroundColor: colors.border }]}>
                <Icon name="whatsapp" size={20} color={colors.secondary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.allowWhatsApp')}</Text>
              <Switch
                value={userData?.allowWhatsApp ?? true}
                onValueChange={(val) => handleToggleContact('allowWhatsApp', val)}
                trackColor={{ false: "#E2E8F0", true: colors.primary }}
                thumbColor="white"
              />
            </View>
          </View>

          <Text style={styles.sectionHeader}>{t('profile.helpSupport')}</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.cardBg }]}>
            <TouchableOpacity style={styles.menuItem} onPress={onOpenFAQ}>
              <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                <Icon name="chat-question-outline" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.secondary }]}>{t('profile.faq')}</Text>
              <ChevronRight size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionHeader}>{t('profile.legal')}</Text>
          <LegalCard />

          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
            <LogOut size={20} color={colors.danger} />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Modal Changement de Mot de Passe */}
      <Modal
        visible={isPasswordModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.passwordModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Changer le mot de passe</Text>
              <TouchableOpacity onPress={() => setIsPasswordModalVisible(false)}>
                <Feather name="x" size={24} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalForm}>
              <Text style={styles.modalLabel}>Mot de passe actuel</Text>
              <View style={styles.modalInputWrapper}>
                <Lock size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Entrez votre mot de passe actuel"
                  secureTextEntry
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                />
              </View>

              <Text style={styles.modalLabel}>Nouveau mot de passe</Text>
              <View style={styles.modalInputWrapper}>
                <Lock size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Nouveau mot de passe"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
              </View>

              <Text style={styles.modalLabel}>Confirmer le nouveau mot de passe</Text>
              <View style={styles.modalInputWrapper}>
                <Lock size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Confirmez le nouveau mot de passe"
                  secureTextEntry
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                />
              </View>

              <TouchableOpacity
                style={[styles.modalSubmitBtn, isChangingPassword && { opacity: 0.7 }]}
                onPress={handleConfirmPasswordChange}
                disabled={isChangingPassword}
              >
                {isChangingPassword ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.modalSubmitBtnText}>Valider le changement</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Sélecteur d'Avatar */}
      <Modal
        visible={isAvatarModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAvatarModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.avatarModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choisissez votre avatar</Text>
              <TouchableOpacity onPress={() => setIsAvatarModalVisible(false)}>
                <Feather name="x" size={24} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView contentContainerStyle={styles.avatarGrid}>
              {AVATAR_PRESETS.map((seed, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.avatarItem}
                  onPress={() => handleSelectAvatar(seed)}
                >
                  <Image 
                    source={{ uri: `https://api.dicebear.com/7.x/avataaars/png?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&mouth[]=smile` }} 
                    style={styles.avatarThumb} 
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity 
              style={[styles.closeBtn, { marginTop: 20 }]} 
              onPress={() => setIsAvatarModalVisible(false)}
            >
              <Text style={styles.closeBtnText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Modal Edition Profil */}
      <Modal
        visible={isEditProfileModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditProfileModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.passwordModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{language === 'fr' ? 'Gérer mon compte' : 'Manage Account'}</Text>
              <TouchableOpacity onPress={() => setIsEditProfileModalVisible(false)}>
                <Feather name="x" size={24} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalForm}>
              <Text style={styles.modalLabel}>{language === 'fr' ? 'Nom Complet' : 'Full Name'}</Text>
              <View style={styles.modalInputWrapper}>
                <User size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder={language === 'fr' ? 'Nom complet' : 'Full Name'}
                  value={editForm.fullName}
                  onChangeText={(val) => setEditForm({ ...editForm, fullName: val })}
                />
              </View>

              <Text style={styles.modalLabel}>{language === 'fr' ? 'Adresse Email' : 'Email Address'}</Text>
              <View style={styles.modalInputWrapper}>
                <Mail size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ex: email@domaine.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={editForm.email}
                  onChangeText={(val) => setEditForm({ ...editForm, email: val })}
                />
              </View>

              <Text style={styles.modalLabel}>{language === 'fr' ? 'Téléphone' : 'Phone'}</Text>
              <View style={styles.modalInputWrapper}>
                <Phone size={18} color={COLORS.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.modalInput}
                  placeholder={language === 'fr' ? 'Numéro de téléphone' : 'Phone Number'}
                  keyboardType="phone-pad"
                  value={editForm.phone}
                  onChangeText={(val) => setEditForm({ ...editForm, phone: val })}
                />
              </View>

              <TouchableOpacity
                style={[styles.modalSubmitBtn, isSavingProfile && { opacity: 0.7 }]}
                onPress={handleSaveProfile}
                disabled={isSavingProfile}
              >
                {isSavingProfile ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.modalSubmitBtnText}>{language === 'fr' ? 'Enregistrer' : 'Save'}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingBottom: 140 },
  header: { backgroundColor: COLORS.primary, height: 240, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, alignItems: 'center', justifyContent: 'center', paddingTop: 20 },
  profileBox: { alignItems: 'center' },
  imageWrapper: { position: 'relative', marginBottom: 16 },
  placeholderImg: { width: 100, height: 100, borderRadius: 34, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20 },
  editImgBtn: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.primary, width: 34, height: 34, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.primary },
  userName: { color: 'white', fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  levelBadge: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 100, marginTop: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  levelText: { color: 'white', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  body: { padding: 24, marginTop: -40 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  statCard: { width: (width - 64) / 3, backgroundColor: 'white', padding: 16, borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 4 },
  statNum: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
  statLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  sectionHeader: { fontSize: 13, fontWeight: '800', color: COLORS.muted, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
  infoCard: { backgroundColor: 'white', borderRadius: 28, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 20, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  infoText: { marginLeft: 16, flex: 1 },
  inputLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '700', marginBottom: 2 },
  inputValue: { fontSize: 16, color: COLORS.secondary, fontWeight: '800' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuLabel: { flex: 1, marginLeft: 16, fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 20, borderRadius: 20, marginTop: 10, borderWidth: 2, borderColor: COLORS.danger + '20' },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 16, marginLeft: 10 },

  // Styles du Modal de mot de passe
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  passwordModalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: 450,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.secondary,
  },
  modalForm: {
    gap: 16,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 4,
  },
  modalInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  modalInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
  },
  modalSubmitBtn: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  modalSubmitBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
  },
  
  // Styles du sélecteur d'avatar
  avatarModalContent: {
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 24,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    paddingVertical: 10,
  },
  avatarItem: {
    width: (width * 0.9 - 80) / 3,
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#F1F5F9',
  },
  avatarThumb: {
    width: '100%',
    height: '100%',
  },
});


// ── Badge styles (scoped) ────────────────────────────────────────────────────
const badgeStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  grid: {
    flexDirection: 'row',
    paddingRight: 10,
  },
  cell: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.8,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#E63946', // Titre en rouge
    marginBottom: 12,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 15,
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  modalCloseBtn: {
    backgroundColor: '#1D3557',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  modalCloseText: {
    color: 'white',
    fontWeight: '800',
  },
});

// ── Legal styles (scoped) ────────────────────────────────────────────────────
const legalStyles = StyleSheet.create({
  listCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 2,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  listItemText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 25,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.secondary,
    marginBottom: 20,
    textAlign: 'center',
  },
  enumScrollView: {
    marginBottom: 20,
  },
  enumRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  bullet: {
    fontSize: 18,
    color: COLORS.secondary,
    marginRight: 10,
    fontWeight: 'bold',
  },
  enumText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text, // Passage à un gris foncé professionnel
    lineHeight: 22,
    fontWeight: '400',
  },
  closeBtn: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: 'center',
  },
  closeBtnText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 16,
  },
});