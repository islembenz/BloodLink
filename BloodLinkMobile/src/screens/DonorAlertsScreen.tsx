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
  doc, serverTimestamp, getDoc, collectionGroup, setDoc, updateDoc
} from 'firebase/firestore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946', secondary: '#1D3557', background: '#F8FAFC',
  white: '#FFFFFF', muted: '#64748B', success: '#10B981', warning: '#F59E0B'
};

const URGENCY_CONFIG = {
  URGENT:   { color: '#E63946', bg: '#FEF2F2', icon: 'alert-circle',  label: 'URGENT' },
  MODERATE: { color: '#F59E0B', bg: '#FFFBEB', icon: 'alert',         label: 'MODÉRÉ' },
  NORMAL:   { color: '#10B981', bg: '#F0FDF4', icon: 'information',   label: 'NORMAL' },
};

export default function DonorAlertsScreen({ 
  onNavigateToChat,
  onNavigateToStatus 
}: { 
  onNavigateToChat?: (chatId: string, otherUserId: string, otherUserName: string) => void,
  onNavigateToStatus?: (requestId: string) => void 
}) {
  const [activeTab, setActiveTab] = useState<'DISPO' | 'MINE' | 'REQUESTS'>('DISPO');
  const [subTab, setSubTab]       = useState<'HOSPITAL' | 'CITIZEN'>('HOSPITAL');
  const [allRequests, setAllRequests] = useState<any[]>([]);
  const [myDonations, setMyDonations] = useState<any[]>([]);
  const [myRequests, setMyRequests]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [userData, setUserData]   = useState<any>(null);

  const currentUser = auth.currentUser;
  const [showQRModal, setShowQRModal]     = useState(false);
  const [qrValue, setQrValue]             = useState('');
  const [selectedDonation, setSelectedDonation] = useState<any>(null);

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
      const acceptedIds = snap.docs.map(d => d.ref.parent.parent?.id);
      const list: any[] = [];
      for (const id of acceptedIds) {
        if (id) {
          const d = await getDoc(doc(db, 'bloodRequests', id));
          if (d.exists()) list.push({ id: d.id, ...d.data() });
        }
      }
      setMyDonations(list);
    });

    const qRequests = query(collection(db, 'bloodRequests'), where('requesterId', '==', currentUser.uid));
    const unsubRequests = onSnapshot(qRequests, snap => {
      setMyRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a:any, b:any) => b.createdAt?.seconds - a.createdAt?.seconds));
    });

    return () => { unsubAll(); unsubDonations(); unsubRequests(); };
  }, []);

  const handleAccept = async (request: any) => {
    if (!currentUser || !userData) return;
    setAccepting(request.id);
    try {
      // Vérifier le nombre actuel d'acceptations
      const snap = await getDoc(doc(db, 'bloodRequests', request.id));
      const data = snap.data();
      const currentCount = data?.acceptedCount || 0;
      const limit = data?.requiredPeople || 30;

      if (currentCount >= limit) {
        Alert.alert('Limite atteinte', 'Cette demande a déjà reçu le nombre maximum de donneurs nécessaires.');
        return;
      }

      await setDoc(doc(db, 'bloodRequests', request.id, 'acceptances', currentUser.uid), {
        donorId:    currentUser.uid,
        donorName:  userData.fullName || 'Donneur',
        bloodType:  userData.bloodType || '?',
        phone:      userData.phone || '',
        email:      currentUser.email,
        acceptedAt: serverTimestamp(),
      });

      // Mettre à jour le compteur (Simulation simple, l'idéal serait une cloud function)
      await updateDoc(doc(db, 'bloodRequests', request.id), {
        acceptedCount: currentCount + 1
      });

      setActiveTab('MINE');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setAccepting(null);
    }
  };

  const availableRequests = allRequests.filter(req => 
    !myDonations.some(my => my.id === req.id) && 
    req.requesterId !== currentUser?.uid &&
    (req.acceptedCount || 0) < (req.requiredPeople || 30)
  );

  const citizenRequests = availableRequests.filter(req => req.type !== 'HOSPITAL_SOS');
  const hospitalRequests = availableRequests.filter(req => req.type === 'HOSPITAL_SOS');

  const getTabData = () => {
    if (activeTab === 'DISPO') return subTab === 'HOSPITAL' ? hospitalRequests : citizenRequests;
    if (activeTab === 'MINE')  return myDonations;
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
              <Text style={[styles.subTabText, subTab === 'HOSPITAL' && styles.activeSubTabText]}>🏥 Hôpitaux</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.subTab, subTab === 'CITIZEN' && styles.activeSubTab]} onPress={() => setSubTab('CITIZEN')}>
              <Text style={[styles.subTabText, subTab === 'CITIZEN' && styles.activeSubTabText]}>👤 Citoyens</Text>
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
          currentData.map(req => {
            const cfg = URGENCY_CONFIG[req.urgency] || URGENCY_CONFIG.NORMAL;
            return (
              <TouchableOpacity 
                key={req.id} 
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
                      <Text style={styles.bloodTypeText}>{req.bloodTypes?.join(', ') || req.bloodType || '?'}</Text>
                   </View>
                   <View style={styles.infoCol}>
                      <Text style={styles.hospitalText} numberOfLines={1}>{req.title || 'Demande sans titre'}</Text>
                      <Text style={styles.notesText}>{req.hospital}</Text>
                   </View>
                </View>

                {req.notes ? (
                  <View style={styles.detailsBox}>
                    <Icon name="information-variant" size={16} color={COLORS.muted} />
                    <Text style={styles.detailsText} numberOfLines={2}>{req.notes}</Text>
                  </View>
                ) : null}

                <View style={styles.progressionRow}>
                  <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${Math.min(((req.acceptedCount || 0) / (req.requiredPeople || 30)) * 100, 100)}%` }]} />
                  </View>
                  <Text style={styles.progressionText}>
                    {req.acceptedCount || 0} / {req.requiredPeople || 30} donneurs
                  </Text>
                </View>

                {activeTab === 'DISPO' && (
                  <TouchableOpacity style={[styles.mainBtn, { backgroundColor: cfg.color }]} onPress={() => handleAccept(req)} disabled={accepting === req.id}>
                    {accepting === req.id ? <ActivityIndicator color="white" /> : <><Icon name="check-bold" size={18} color="white" /><Text style={styles.btnText}>Accepter le don</Text></>}
                  </TouchableOpacity>
                )}
                
                {activeTab === 'MINE' && (
                  <>
                    <View style={styles.mineActions}>
                      {req.type !== 'HOSPITAL_SOS' ? (
                        <>
                          <TouchableOpacity style={styles.chatBtn} onPress={() => onNavigateToChat?.(`${req.id}_${currentUser?.uid}`, req.requesterId, 'Demandeur')}>
                            <Icon name="chat-outline" size={20} color={COLORS.secondary} /><Text style={styles.chatBtnText}>Chat</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(`https://wa.me/${req.requesterPhone?.replace(/\s/g, '')}`)}>
                            <Icon name="whatsapp" size={20} color="white" /><Text style={styles.waBtnText}>WhatsApp</Text>
                          </TouchableOpacity>
                        </>
                      ) : (
                        <View style={styles.hospitalNotice}>
                          <Icon name="information-outline" size={16} color={COLORS.muted} />
                          <Text style={styles.hospitalNoticeText}>Présentez-vous directement à l'hôpital.</Text>
                        </View>
                      )}
                    </View>
                    <TouchableOpacity 
                      style={styles.passBtn} 
                      onPress={() => {
                        setQrValue(JSON.stringify({ requestId: req.id, donorId: currentUser?.uid }));
                        setSelectedDonation(req);
                        setShowQRModal(true);
                      }}
                    >
                      <Icon name="qrcode" size={20} color="white" />
                      <Text style={styles.passBtnText}>Mon Pass de Validation</Text>
                    </TouchableOpacity>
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
               <Text style={styles.modalTitle}>Pass de Donneur</Text>
               <TouchableOpacity onPress={() => setShowQRModal(false)}>
                 <Icon name="close" size={24} color={COLORS.secondary} />
               </TouchableOpacity>
            </View>
            
            <View style={styles.qrContainer}>
              <QRCode value={qrValue} size={200} color={COLORS.secondary} />
            </View>

            <Text style={styles.qrInstruction}>
              Montrez ce code au demandeur après votre don pour qu'il puisse valider la procédure.
            </Text>

            <View style={styles.qrDetails}>
               <Text style={styles.qrDetailText}>🏥 {selectedDonation?.hospital}</Text>
               <Text style={styles.qrDetailText}>🩸 {selectedDonation?.bloodTypes?.join(', ') || selectedDonation?.bloodType}</Text>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowQRModal(false)}>
               <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.background },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:        { paddingHorizontal: 20, paddingTop: 20 },
  headerTitle:   { fontSize: 26, fontWeight: '900', color: COLORS.secondary, marginBottom: 15 },
  tabBar:        { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 10 },
  tab:           { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  activeTab:     { backgroundColor: 'white', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  tabText:       { fontSize: 11, fontWeight: '800', color: COLORS.muted },
  activeTabText: { color: COLORS.secondary },
  subTabBar:     { flexDirection: 'row', gap: 10, marginTop: 10, marginBottom: 5 },
  subTab:        { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 14, backgroundColor: 'white', borderWidth: 1, borderColor: '#F1F5F9' },
  activeSubTab:  { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  subTabText:    { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  activeSubTabText: { color: 'white' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 10 },
  card:          { backgroundColor: 'white', borderRadius: 22, padding: 16, marginBottom: 16, borderLeftWidth: 5, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  cardHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  urgencyBadge:  { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  urgencyText:   { fontSize: 10, fontWeight: '900' },
  cardBody:      { flexDirection: 'row', marginBottom: 12, gap: 12 },
  bloodTypeBox:  { minWidth: 44, height: 44, paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  bloodTypeText: { fontSize: 13, fontWeight: '900', color: COLORS.primary },
  patientTag:    { fontSize: 11, color: COLORS.muted, fontWeight: '700' },
  infoCol:       { flex: 1, justifyContent: 'center' },
  hospitalText:  { fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  notesText:     { fontSize: 12, color: COLORS.muted },
  mainBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 44, borderRadius: 10, gap: 8 },
  btnText:       { color: 'white', fontWeight: '800', fontSize: 14 },
  mineActions:   { flexDirection: 'row', gap: 10 },
  chatBtn:       { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 42, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', gap: 6 },
  chatBtnText:   { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  waBtn:         { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 42, borderRadius: 10, backgroundColor: '#25D366', gap: 6 },
  waBtnText:     { fontSize: 12, fontWeight: '700', color: 'white' },
  emptyState:    { flex: 1, alignItems: 'center', marginTop: 60 },
  emptyTitle:    { fontSize: 16, fontWeight: '800', color: COLORS.secondary, marginTop: 15 },
  hospitalNotice: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10 },
  hospitalNoticeText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  passBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, borderRadius: 12, backgroundColor: COLORS.secondary, gap: 10, marginTop: 12 },
  passBtnText:   { color: 'white', fontWeight: '800', fontSize: 13 },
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
