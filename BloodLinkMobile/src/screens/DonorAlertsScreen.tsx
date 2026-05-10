import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, ActivityIndicator, Alert, Linking, Dimensions, Modal
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { auth, db } from '../api/firebaseConfig';
import {
  collection, query, where, onSnapshot,
  doc, serverTimestamp, getDoc, collectionGroup, setDoc, updateDoc, increment, deleteDoc
} from 'firebase/firestore';
import { normalizeAlgerianPhone } from '../utils/phoneUtils';
import { useSettings } from '../context/SettingsContext';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946', secondary: '#1D3557', background: '#F8FAFC',
  white: '#FFFFFF', muted: '#64748B', success: '#10B981', warning: '#F59E0B'
};

const URGENCY_CONFIG = {
  URGENT: { color: '#E63946', bg: '#FEF2F2', icon: 'alert-circle' },
  MODERATE: { color: '#F59E0B', bg: '#FFFBEB', icon: 'alert' },
  NORMAL: { color: '#10B981', bg: '#F0FDF4', icon: 'information' },
};

export default function DonorAlertsScreen({
  onNavigateToChat,
  onNavigateToStatus
}: {
  onNavigateToChat?: (chatId: string, otherUserId: string, otherUserName: string) => void,
  onNavigateToStatus?: (requestId: string) => void
}) {
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState<'DISPO' | 'MINE' | 'REQUESTS'>('DISPO');
  const [subTab, setSubTab] = useState<'HOSPITAL' | 'CITIZEN'>('HOSPITAL');
  const [allRequests, setAllRequests] = useState<any[]>([]);
  const [myDonations, setMyDonations] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);

  const currentUser = auth.currentUser;
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrValue, setQrValue] = useState('');
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [eligibility, setEligibility] = useState({ isEligible: true, remainingText: '' });

  useEffect(() => {
    if (userData) {
      let isEligible = userData.eligible !== false;
      let remainingText = '';

      if (userData.lastDonationDate) {
        const lastDate = userData.lastDonationDate.toDate ? userData.lastDonationDate.toDate() : new Date(userData.lastDonationDate.seconds * 1000);
        const threeMonthsLater = new Date(lastDate);
        threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
        const now = new Date();

        if (now < threeMonthsLater) {
          isEligible = false;
          
          const diffTime = Math.abs(threeMonthsLater.getTime() - now.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays > 30) {
             const months = Math.floor(diffDays / 30);
             const days = diffDays % 30;
             remainingText = `${months} mois${days > 0 ? ` et ${days} jours` : ''}`;
          } else {
             remainingText = `${diffDays} jours`;
          }
        }
      }
      setEligibility({ isEligible, remainingText: remainingText });
    }
  }, [userData]);

  useEffect(() => {
    if (!currentUser) return;

    getDoc(doc(db, 'users', currentUser.uid)).then(snap => {
      if (snap.exists()) setUserData(snap.data());
    });

    const qAll = query(collection(db, 'bloodRequests'), where('status', '==', 'PENDING'));
    const unsubAll = onSnapshot(qAll, snap => {
      setAllRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    const qDonations = query(collectionGroup(db, 'acceptances'), where('donorId', '==', currentUser.uid));
    const unsubDonations = onSnapshot(qDonations, async (snap) => {
      const list: any[] = [];
      for (const acceptanceDoc of snap.docs) {
        const acceptanceData = acceptanceDoc.data();
        // Si le don est déjà validé (via QR scan), on ne l'affiche plus dans les alertes actives
        if (acceptanceData.status === 'Validé') continue;

        const requestId = acceptanceDoc.ref.parent.parent?.id;
        if (requestId) {
          const d = await getDoc(doc(db, 'bloodRequests', requestId));
          if (d.exists()) {
            const reqData = d.data();
            // On n'affiche que les demandes qui ne sont pas terminées ou annulées
            if (reqData.status !== 'COMPLETED' && reqData.status !== 'CANCELLED') {
              list.push({ id: d.id, ...reqData });
            }
          }
        }
      }
      setMyDonations(list);
    });

    const qRequests = query(collection(db, 'bloodRequests'), where('requesterId', '==', currentUser.uid));
    const unsubRequests = onSnapshot(qRequests, snap => {
      setMyRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => b.createdAt?.seconds - a.createdAt?.seconds));
    });

    return () => { unsubAll(); unsubDonations(); unsubRequests(); };
  }, []);

  const handleAccept = async (request: any) => {
    if (!currentUser || !userData) return;
    setAccepting(request.id);
    try {
      // Vérification double sécurité : nombre d'acceptations
      const snap = await getDoc(doc(db, 'bloodRequests', request.id));
      const data = snap.data();
      const currentCount = data?.acceptedCount || 0;
      const limit = data?.requiredPeople === "Illimité" ? Infinity : (parseInt(data?.requiredPeople, 10) || 30);

      if (myDonations.length > 0) {
        Alert.alert(t('donorAlerts.alert.actionImpossible'), t('donorAlerts.alert.activeDonation'));
        return;
      }

      if (!eligibility.isEligible) {
        Alert.alert(t('donorAlerts.alert.restPeriodTitle'), t('donorAlerts.alert.eligibleIn', { remainingText: eligibility.remainingText || t('common.someTime') }));
        return;
      }

      if (currentCount >= limit) {
        Alert.alert(t('donorAlerts.alert.limitReached'), t('donorAlerts.alert.maxDonors'));
        return;
      }

      await setDoc(doc(db, 'bloodRequests', request.id, 'acceptances', currentUser.uid), {
        donorId: currentUser.uid,
        donorName: userData.fullName || 'Donneur',
        requestTitle: request.title || 'Demande sans titre',
        patientName: request.patientName || '',
        bloodType: userData.bloodType || '?',
        phone: userData.phone || '',
        email: currentUser.email,
        allowCalls: userData.allowCalls !== false,
        allowWhatsApp: userData.allowWhatsApp !== false,
        acceptedAt: serverTimestamp(),
      });

      // INCRÉMENTER LE COMPTEUR SUR LA DEMANDE ET PASSER EN ACCEPTED
      await updateDoc(doc(db, 'bloodRequests', request.id), {
        acceptedCount: increment(1),
        status: 'ACCEPTED'
      });

      setActiveTab('MINE');
    } catch (e: any) {
      Alert.alert(t('donorAlerts.alert.error'), e.message);
    } finally {
      setAccepting(null);
    }
  };

  const handleCancelDonation = async (request: any) => {
    if (!currentUser) return;

    Alert.alert(
      t('donorAlerts.cancelDonation.confirmTitle'),
      t('donorAlerts.cancelDonation.confirmMessage'),
      [
        { text: t('no'), style: 'cancel' },
        {
          text: t('donorAlerts.cancelDonation.confirm'),
          style: 'destructive',
          onPress: async () => {
            setAccepting(request.id);
            try {
              // 1. Supprimer le document d'acceptation
              await deleteDoc(doc(db, 'bloodRequests', request.id, 'acceptances', currentUser.uid));

              // 2. Décrémenter le compteur sur la demande
              await updateDoc(doc(db, 'bloodRequests', request.id), {
                acceptedCount: increment(-1)
              });

              Alert.alert(t('success'), t('donorAlerts.cancelDonation.success'));
            } catch (e: any) {
              Alert.alert(t('donorAlerts.alert.error'), e.message);
            } finally {
              setAccepting(null);
            }
          }
        }
      ]
    );
  };

  const availableRequests = allRequests.filter(req =>
    !myDonations.some(my => my.id === req.id) &&
    req.requesterId !== currentUser?.uid &&
    (req.status !== "Clôturée") &&
    (req.requiredPeople === "Illimité" || (req.acceptedCount || 0) < (parseInt(req.requiredPeople, 10) || 30))
  );

  const citizenRequests = availableRequests.filter(req => req.type !== 'HOSPITAL_SOS');
  const hospitalRequests = availableRequests.filter(req => req.type === 'HOSPITAL_SOS');

  const getTabData = () => {
    if (activeTab === 'DISPO') return subTab === 'HOSPITAL' ? hospitalRequests : citizenRequests;
    if (activeTab === 'MINE') return myDonations;
    return myRequests;
  };

  const currentData = getTabData();

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Centre d'Alertes</Text>
        <View style={styles.tabBar}>
          <TouchableOpacity style={[styles.tab, activeTab === 'DISPO' && styles.activeTab]} onPress={() => setActiveTab('DISPO')}>
            <Text style={[styles.tabText, activeTab === 'DISPO' && styles.activeTabText]}>Exploration</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'MINE' && styles.activeTab]} onPress={() => setActiveTab('MINE')}>
            <Text style={[styles.tabText, activeTab === 'MINE' && styles.activeTabText]}>Mes Dons</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'REQUESTS' && styles.activeTab]} onPress={() => setActiveTab('REQUESTS')}>
            <Text style={[styles.tabText, activeTab === 'REQUESTS' && styles.activeTabText]}>Mes SOS</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'DISPO' && (
          <View style={styles.subTabBar}>
            <TouchableOpacity style={[styles.subTab, subTab === 'HOSPITAL' && styles.activeSubTab]} onPress={() => setSubTab('HOSPITAL')}>
              <Text style={[styles.subTabText, subTab === 'HOSPITAL' && styles.activeSubTabText]}>🏥 {t('donorAlerts.subTab.hospitals')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.subTab, subTab === 'CITIZEN' && styles.activeSubTab]} onPress={() => setSubTab('CITIZEN')}>
              <Text style={[styles.subTabText, subTab === 'CITIZEN' && styles.activeSubTabText]}>👤 {t('donorAlerts.subTab.citizens')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {currentData.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="bell-off-outline" size={60} color={COLORS.muted + '40'} />
            <Text style={styles.emptyTitle}>Rien à afficher ici</Text>
          </View>
        ) : (
          currentData.map((req, index) => {
            const cfg = URGENCY_CONFIG[req.urgency] || URGENCY_CONFIG.NORMAL;
            const isFull = req.requiredPeople !== "Illimité" && (req.acceptedCount || 0) >= (parseInt(req.requiredPeople, 10) || 30);

            return (
              <TouchableOpacity
                key={`${activeTab}-${req.id}-${index}`}
                style={[styles.card, { borderLeftColor: cfg.color }]}
                disabled={activeTab !== 'REQUESTS'}
                onPress={() => activeTab === 'REQUESTS' && onNavigateToStatus?.(req.id)}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.urgencyBadge, { backgroundColor: cfg.bg }]}>
                    <Icon name={cfg.icon} size={14} color={cfg.color} />
                    <Text style={[styles.urgencyText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                  <Text style={styles.patientTag}>Patient: {req.patientName || 'N/A'}</Text>
                  {activeTab === 'REQUESTS' && <Icon name="chevron-right" size={20} color={COLORS.muted} />}
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.bloodTypeBox}>
                    <Text style={styles.bloodTypeText}>{Array.isArray(req.bloodTypes) ? req.bloodTypes.join(', ') : (req.bloodType || '?')}</Text>
                  </View>
                  <View style={styles.infoCol}>
                    <Text style={styles.hospitalText} numberOfLines={1}>{req.title || 'Demande sans titre'}</Text>
                    <Text style={styles.notesText}>{req.hospital || req.target}</Text>
                  </View>
                </View>

                {req.notes || req.description ? (
                  <View style={styles.detailsBox}>
                    <Icon name="information-variant" size={16} color={COLORS.muted} />
                    <Text style={styles.detailsText} numberOfLines={2}>{req.notes || req.description}</Text>
                  </View>
                ) : null}

                <View style={styles.progressionRow}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${Math.min(((req.acceptedCount || 0) / (req.requiredPeople === "Illimité" ? 100 : (parseInt(req.requiredPeople, 10) || 30))) * 100, 100)}%` }]} />
                  </View>
                  <Text style={styles.progressionText}>
                    {req.acceptedCount || 0} / {req.requiredPeople || 30} donneurs
                  </Text>
                </View>

                {activeTab === 'DISPO' && (
                  <TouchableOpacity
                    style={[
                      styles.mainBtn,
                      { backgroundColor: cfg.color },
                      (isFull || !eligibility.isEligible) && { backgroundColor: '#CBD5E1' }
                    ]}
                    onPress={() => {
                        if (!eligibility.isEligible) {
                            Alert.alert('Repos requis', `Vous êtes en période de repos. Vous serez éligible dans ${eligibility.remainingText}.`);
                            return;
                        }
                        handleAccept(req);
                    }}
                    disabled={accepting === req.id || isFull}
                  >
                    {accepting === req.id ? (
                      <ActivityIndicator color="white" />
                    ) : isFull ? (
                      <Text style={styles.btnText}>DEMANDE COMPLÈTE</Text>
                    ) : !eligibility.isEligible ? (
                      <Text style={styles.btnText}>PÉRIODE DE REPOS</Text>
                    ) : (
                      <><Icon name="check-bold" size={18} color="white" /><Text style={styles.btnText}>Accepter le don</Text></>
                    )}
                  </TouchableOpacity>
                )}

                {activeTab === 'MINE' && (
                  <>
                    <View style={styles.mineActions}>
                      {req.type !== 'HOSPITAL_SOS' ? (
                        <>
                           <TouchableOpacity style={styles.chatBtn} onPress={() => onNavigateToChat?.(`${req.id}_${currentUser?.uid}`, req.requesterId, req.requesterName || 'Demandeur')}>
                             <Icon name="chat-outline" size={20} color={COLORS.secondary} /><Text style={styles.chatBtnText}>Chat</Text>
                           </TouchableOpacity>
                           {req.allowWhatsApp !== false && (
                             <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(`https://wa.me/${normalizeAlgerianPhone(req.requesterPhone)}`)}>
                               <Icon name="whatsapp" size={20} color="white" /><Text style={styles.waBtnText}>WhatsApp</Text>
                             </TouchableOpacity>
                           )}
                           {req.allowCalls !== false && (
                             <TouchableOpacity style={[styles.chatBtn, { borderColor: '#E2E8F0' }]} onPress={() => Linking.openURL(`tel:${normalizeAlgerianPhone(req.requesterPhone)}`)}>
                               <Icon name="phone-outline" size={20} color={COLORS.secondary} /><Text style={styles.chatBtnText}>Appeler</Text>
                             </TouchableOpacity>
                           )}
                        </>
                      ) : (
                        <View style={styles.hospitalNotice}>
                          <Icon name="information-outline" size={16} color={COLORS.muted} />
                          <Text style={styles.hospitalNoticeText}>Présentez-vous directement à l'hôpital.</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.mineActions}>
                      <TouchableOpacity
                        style={styles.passBtn}
                        onPress={() => {
                          setQrValue(JSON.stringify({ requestId: req.id, donorId: currentUser?.uid }));
                          setSelectedDonation(req);
                          setShowQRModal(true);
                        }}
                      >
                        <Icon name="qrcode" size={20} color="white" />
                        <Text style={styles.passBtnText}>Pass de Validation</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cancelBtn}
                        onPress={() => handleCancelDonation(req)}
                        disabled={accepting === req.id}
                      >
                        {accepting === req.id ? (
                          <ActivityIndicator color={COLORS.primary} size="small" />
                        ) : (
                          <Icon name="close-circle-outline" size={20} color={COLORS.primary} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* MODAL QR PASS DONNEUR */}
      <Modal visible={showQRModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.qrModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('donorAlerts.modal.passTitle')}</Text>
              <TouchableOpacity onPress={() => setShowQRModal(false)}>
                <Icon name="close" size={24} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.qrContainer}>
              <QRCode value={qrValue} size={200} color={COLORS.secondary} />
            </View>

            <Text style={styles.qrInstruction}>{t('donorAlerts.modal.instruction')}</Text>

            <View style={styles.qrDetails}>
              <Text style={styles.qrDetailText}>🏥 {selectedDonation?.hospital || selectedDonation?.target}</Text>
              <Text style={styles.qrDetailText}>🩸 {Array.isArray(selectedDonation?.bloodTypes) ? selectedDonation?.bloodTypes.join(', ') : selectedDonation?.bloodType}</Text>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowQRModal(false)}>
              <Text style={styles.closeBtnText}>{t('donorAlerts.modal.close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 20 },
  headerTitle: { fontSize: 26, fontWeight: '900', color: COLORS.secondary, marginBottom: 15 },
  tabBar: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: 'white', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  tabText: { fontSize: 11, fontWeight: '800', color: COLORS.muted },
  activeTabText: { color: COLORS.secondary },
  subTabBar: { flexDirection: 'row', gap: 10, marginTop: 10, marginBottom: 5 },
  subTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 14, backgroundColor: 'white', borderWidth: 1, borderColor: '#F1F5F9' },
  activeSubTab: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  subTabText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  activeSubTabText: { color: 'white' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 10 },
  card: { backgroundColor: 'white', borderRadius: 22, padding: 16, marginBottom: 16, borderLeftWidth: 5, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  urgencyBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  urgencyText: { fontSize: 10, fontWeight: '900' },
  cardBody: { flexDirection: 'row', marginBottom: 12, gap: 12 },
  bloodTypeBox: { minWidth: 44, height: 44, paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  bloodTypeText: { fontSize: 13, fontWeight: '900', color: COLORS.primary },
  patientTag: { fontSize: 11, color: COLORS.muted, fontWeight: '700' },
  infoCol: { flex: 1, justifyContent: 'center' },
  hospitalText: { fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  notesText: { fontSize: 12, color: COLORS.muted },
  mainBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 44, borderRadius: 10, gap: 8 },
  btnText: { color: 'white', fontWeight: '800', fontSize: 14 },
  mineActions: { flexDirection: 'row', gap: 10 },
  chatBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 42, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', gap: 6 },
  chatBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  waBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 42, borderRadius: 10, backgroundColor: '#25D366', gap: 6 },
  waBtnText: { fontSize: 12, fontWeight: '700', color: 'white' },
  emptyState: { flex: 1, alignItems: 'center', marginTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.secondary, marginTop: 15 },
  hospitalNotice: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10 },
  hospitalNoticeText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  passBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, borderRadius: 12, backgroundColor: COLORS.secondary, gap: 10, marginTop: 12 },
  passBtnText: { color: 'white', fontWeight: '800', fontSize: 13 },
  cancelBtn: { width: 48, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  qrModalContent: { backgroundColor: 'white', borderRadius: 32, padding: 24, width: '100%', alignItems: 'center' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 30 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
  qrContainer: { padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, elevation: 5, marginBottom: 25 },
  qrInstruction: { textAlign: 'center', color: COLORS.secondary, fontSize: 14, lineHeight: 20, marginBottom: 20, opacity: 0.7 },
  qrDetails: { width: '100%', backgroundColor: COLORS.background, padding: 15, borderRadius: 16, marginBottom: 25 },
  qrDetailText: { fontSize: 13, color: COLORS.secondary, fontWeight: '700', marginBottom: 5 },
  closeBtn: { backgroundColor: COLORS.secondary, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14 },
  closeBtnText: { color: 'white', fontWeight: '800' },
  detailsBox: { flexDirection: 'row', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, marginTop: 5, gap: 8, alignItems: 'center' },
  detailsText: { fontSize: 12, color: COLORS.muted, fontStyle: 'italic', flex: 1 },
  progressionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  progressBarBg: { flex: 1, height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.success, borderRadius: 3 },
  progressionText: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
});