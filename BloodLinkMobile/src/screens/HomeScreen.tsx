import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Animated,
    StatusBar,
    Alert,
    Platform,
    Modal,
    ActivityIndicator
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { auth, db } from '../api/firebaseConfig';
import { doc, onSnapshot, collection, query, where, limit, collectionGroup, getDoc, getDocs, updateDoc } from 'firebase/firestore';
import { useSettings } from '../context/SettingsContext';

const { width } = Dimensions.get('window');

const COLORS = {
    primary: '#E63946',
    secondary: '#1D3557',
    background: '#F8FAFC',
    white: '#FFFFFF',
    text: '#1E293B',
    muted: '#64748B',
    accent: '#A8DADC'
};

export default function HomeScreen({ eligible, onNavigate }: { eligible: boolean, onNavigate?: (screen: string, requestId?: string) => void }) {
    const { colors, t } = useSettings();
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [userData, setUserData] = useState({ fullName: 'Utilisateur', bloodType: '?' });
    const [activeRequest, setActiveRequest] = useState<any>(null);
    const [activeDonation, setActiveDonation] = useState<any>(null);
    const [showQRModal, setShowQRModal] = useState(false);
    const [qrValue, setQrValue] = useState('');
    const [mapPoints, setMapPoints] = useState<any[]>([]);
    const [eligibilityInfo, setEligibilityInfo] = useState<{ isEligible: boolean, title: string, sub: string } | null>(null);

    // Profil utilisateur
    useEffect(() => {
        const user = auth.currentUser;
        if (user) {
            const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data() as any;
                    setUserData(data);

                    let isElig = data.eligible !== false;
                    let title = "Mode Réception Uniquement";
                    let sub = "Vous n'êtes pas éligible au don actuellement.";

                    if (data.lastDonationDate) {
                        const lastDate = data.lastDonationDate.toDate ? data.lastDonationDate.toDate() : new Date(data.lastDonationDate.seconds * 1000);
                        const threeMonthsLater = new Date(lastDate);
                        threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
                        const now = new Date();

                        if (now < threeMonthsLater) {
                            isElig = false;
                            
                            const diffTime = Math.abs(threeMonthsLater.getTime() - now.getTime());
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                            
                            let remainingText = '';
                            if (diffDays > 30) {
                                const months = Math.floor(diffDays / 30);
                                const days = diffDays % 30;
                                remainingText = `${months} mois${days > 0 ? ` et ${days} jours` : ''}`;
                            } else {
                                remainingText = `${diffDays} jours`;
                            }

                            title = "Période de Repos";
                            sub = `Vous serez de nouveau éligible dans ${remainingText}.`;
                        }
                    }

                    if (!isElig) {
                        setEligibilityInfo({ isEligible: false, title, sub });
                    } else {
                        setEligibilityInfo({ isEligible: true, title: "Prêt à aider", sub: "Vous êtes actuellement éligible au don de sang." });
                    }
                }
            });
            return () => unsubscribe();
        }
    }, []);

    // Points sur la carte
    useEffect(() => {
        if (!location) return;

        const fetchDonors = async () => {
            try {
                const currentUser = auth.currentUser;
                const q = query(collection(db, 'users'), where('role', '==', 'donor'));
                const snapshot = await getDocs(q);
                const donorsList: any[] = [];

                snapshot.forEach((docSnap) => {
                    if (currentUser && docSnap.id === currentUser.uid) return;
                    const data = docSnap.data();
                    
                    if (data.lat && data.lng) {
                        donorsList.push({
                            id: docSnap.id,
                            ...data,
                            type: 'DONOR',
                        });
                    }
                });
                setMapPoints(prev => [...prev.filter(p => p.type !== 'DONOR'), ...donorsList]);
            } catch (error) {
                console.error('Error fetching donors for map:', error);
            }
        };

        fetchDonors();

        const unsubTrucks = onSnapshot(collection(db, "trucks"), (snap) => {
            const trucks = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'TRUCK' }));
            setMapPoints(prev => [...prev.filter(p => p.type !== 'TRUCK'), ...trucks]);
        });
        const unsubCenters = onSnapshot(collection(db, "centers"), (snap) => {
            const centers = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'CENTER' }));
            setMapPoints(prev => [...prev.filter(p => p.type !== 'CENTER'), ...centers]);
        });
        return () => { unsubTrucks(); unsubCenters(); };
    }, [location]);

    // Demandes actives
    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;
        const q = query(collection(db, 'bloodRequests'), where('requesterId', '==', user.uid), where('status', 'in', ['PENDING', 'ACCEPTED']), limit(1));
        const unsub = onSnapshot(q, snap => {
            if (!snap.empty) setActiveRequest({ id: snap.docs[0].id, ...snap.docs[0].data() });
            else setActiveRequest(null);
        });
        return () => unsub();
    }, []);

    // Dons actifs
    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;
        const q = query(collectionGroup(db, 'acceptances'), where('donorId', '==', user.uid));
        const unsub = onSnapshot(q, async (snap) => {
            let foundActive = false;
            for (const acc of snap.docs) {
                const accData = acc.data();
                const reqId = acc.ref.parent.parent?.id;
                
                // Si l'acceptation est déjà validée, on ignore
                if (accData.status === 'Validé') continue;

                if (reqId) {
                    const d = await getDoc(doc(db, 'bloodRequests', reqId));
                    if (d.exists()) {
                        const reqData = d.data();
                        // On n'affiche que si la demande est toujours active (PENDING ou ACCEPTED)
                        if (reqData.status === 'PENDING' || reqData.status === 'ACCEPTED') {
                            setActiveDonation({ id: d.id, ...reqData });
                            setQrValue(JSON.stringify({ requestId: d.id, donorId: user.uid }));
                            foundActive = true;
                            break; // On a trouvé le don actif
                        }
                    }
                }
            }
            if (!foundActive) setActiveDonation(null);
        });
        return () => unsub();
    }, []);

    // Localisation
    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc);

            // Mettre à jour la position dans Firestore pour le tracking en temps réel
            const user = auth.currentUser;
            if (user) {
                try {
                    await updateDoc(doc(db, 'users', user.uid), {
                        lat: loc.coords.latitude,
                        lng: loc.coords.longitude
                    });
                } catch (e) {
                    console.log('Error updating location:', e);
                }
            }
        })();
    }, []);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle="dark-content" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                <View style={styles.topBar}>
                    <View>
                        <Text style={[styles.welcomeText, { color: colors.muted }]}>{t('home.greeting')}</Text>
                        <Text style={[styles.nameText, { color: colors.secondary }]}>{userData.fullName}</Text>
                    </View>
                    <View style={styles.bloodTypeBadge}>
                        <Text style={styles.bloodTypeText}>{userData.bloodType}</Text>
                    </View>
                </View>

                {eligibilityInfo && (
                    <View style={[
                        styles.ineligibilityCard, 
                        eligibilityInfo.isEligible && { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }
                    ]}>
                        <Icon 
                            name={eligibilityInfo.isEligible ? "check-circle" : (eligibilityInfo.title === "Période de Repos" ? "timer-sand" : "alert-circle")} 
                            size={24} 
                            color={eligibilityInfo.isEligible ? "#10B981" : (eligibilityInfo.title === "Période de Repos" ? "#F59E0B" : "#E63946")} 
                        />
                        <View style={styles.ineligibilityTextContent}>
                            <Text style={[
                                styles.ineligibilityTitle, 
                                eligibilityInfo.title === "Période de Repos" && { color: '#D97706' },
                                eligibilityInfo.isEligible && { color: '#047857' }
                            ]}>{eligibilityInfo.title}</Text>
                            <Text style={[
                                styles.ineligibilitySub, 
                                eligibilityInfo.title === "Période de Repos" && { color: '#D97706' },
                                eligibilityInfo.isEligible && { color: '#047857' }
                            ]}>{eligibilityInfo.sub}</Text>
                        </View>
                    </View>
                )}

                {activeRequest && (
                    <TouchableOpacity style={styles.activeBanner} onPress={() => onNavigate?.('STATUS', activeRequest.id)}>
                        <View style={styles.activeBannerDot} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.activeBannerTitle}>{activeRequest.title || t('home.activeRequest.defaultTitle')} 🩸</Text>
                            <Text style={styles.activeBannerSub} numberOfLines={1}>{activeRequest.hospital}</Text>
                        </View>
                        <Icon name="chevron-right" size={22} color="white" />
                    </TouchableOpacity>
                )}

                {activeDonation && (
                    <TouchableOpacity style={[styles.activeBanner, { backgroundColor: COLORS.secondary }]} onPress={() => setShowQRModal(true)}>
                        <View style={[styles.activeBannerDot, { backgroundColor: '#10B981' }]} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.activeBannerTitle}>{t('home.activeDonation.title')} 🤝</Text>
                            <Text style={styles.activeBannerSub}>{activeDonation.hospital}</Text>
                        </View>
                        <Icon name="qrcode" size={24} color="white" />
                    </TouchableOpacity>
                )}

                <View style={styles.heroCard}>
                    <View style={styles.heroTextContent}>
                        <Text style={styles.heroTitle}>{t('home.sos.title')}</Text>
                        <Text style={styles.heroSub}>{t('home.sos.sub')}</Text>
                        <TouchableOpacity style={styles.heroBtn} onPress={() => onNavigate?.('CREATE')}>
                            <Text style={styles.heroBtnText}>{t('home.sosButton')}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.heroIconBox}><Icon name="hand-heart" size={60} color="white" /></View>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t('home.centers.title')}</Text>
                    <TouchableOpacity onPress={() => onNavigate?.('MAP')}><Text style={styles.seeAll}>{t('home.seeAll')}</Text></TouchableOpacity>
                </View>

                <View style={[styles.mapContainer, { backgroundColor: colors.cardBg }]}>
                    {location ? (
                        <MapView
                            style={styles.map}
                            initialRegion={{
                                latitude: location.coords.latitude,
                                longitude: location.coords.longitude,
                                latitudeDelta: 0.1,
                                longitudeDelta: 0.1,
                            }}
                        >
                            {mapPoints.map((point) => {
                                let icon = '🩸';
                                let isDonor = false;

                                if (point.type === 'CENTER') { icon = '🏥'; }
                                else if (point.type === 'TRUCK') { icon = '🚚'; }
                                else if (point.type === 'DONOR') { isDonor = true; }

                                return (
                                    <Marker
                                        key={point.id}
                                        coordinate={{
                                            latitude: (parseFloat(point.lat) || 0) as any,
                                            longitude: (parseFloat(point.lng) || 0) as any
                                        }}
                                    >
                                        <View style={{ 
                                            width: 48, height: 48, borderRadius: 24, 
                                            backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', 
                                            shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
                                            elevation: 4, borderWidth: 1, borderColor: '#E2E8F0' 
                                        }}>
                                            <Text style={{ fontSize: 18, marginTop: isDonor && point.bloodType ? -2 : 0 }}>{icon}</Text>
                                            {isDonor && point.bloodType && (
                                                <Text style={{ fontSize: 10, fontWeight: '800', color: '#64748B', marginTop: 1 }}>
                                                    {point.bloodType}
                                                </Text>
                                            )}
                                        </View>
                                    </Marker>
                                );
                            })}

                            <Marker coordinate={{ latitude: location.coords.latitude, longitude: location.coords.longitude }}>
                                <View style={styles.customMarker}>
                                    <Icon name="account-check" size={20} color="white" />
                                </View>
                            </Marker>
                        </MapView>
                    ) : (
                        <View style={styles.mapPlaceholder}><ActivityIndicator color={COLORS.primary}/></View>
                    )}
                </View>

                <Text style={styles.sectionTitle}>{t('home.quickActions')}</Text>
                <View style={styles.actionGrid}>
                    {[
                        { id: 'CREATE',         label: t('home.action.request'), icon: 'plus-circle',     col: COLORS.primary },
                        { id: 'SEARCH_DONORS',  label: t('home.action.donors'),  icon: 'account-search',  col: '#457B9D' },
                        { id: 'GUIDE',          label: t('home.action.infos'),   icon: 'book-open-variant', col: COLORS.secondary },
                        { id: 'HISTORY',        label: t('history.title'),       icon: 'history',         col: '#10B981' },
                    ].map((item) => (
                        <TouchableOpacity key={item.id} style={styles.actionCard} onPress={() => onNavigate?.(item.id)}>
                            <View style={[styles.iconWrapper, { backgroundColor: item.col + '15' }]}>
                                <Icon name={item.icon as any} size={26} color={item.col} />
                            </View>
                            <Text style={styles.actionLabel}>{item.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>

            {/* MODAL QR */}
            <Modal visible={showQRModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.qrModalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Pass de Validation</Text>
                            <TouchableOpacity onPress={() => setShowQRModal(false)}><Icon name="close" size={24} color={COLORS.secondary} /></TouchableOpacity>
                        </View>
                        <View style={styles.qrContainer}><QRCode value={qrValue || '{}'} size={200} color={COLORS.secondary} /></View>
                        <Text style={styles.qrInstruction}>Faites scanner ce code par le centre de collecte ou l'hôpital pour valider votre don.</Text>
                        <View style={styles.qrDetails}>
                            <Text style={styles.qrDetailText}>📍 {activeDonation?.hospital}</Text>
                            <Text style={styles.qrDetailText}>🩸 Besoin : {activeDonation?.bloodTypes?.join(', ')}</Text>
                        </View>
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowQRModal(false)}><Text style={styles.closeBtnText}>Fermer</Text></TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    scrollContent: { paddingHorizontal: 25, paddingBottom: 120 },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 30 },
    welcomeText: { fontSize: 16, color: COLORS.muted, fontWeight: '500' },
    nameText: { fontSize: 24, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5 },
    bloodTypeBadge: { width: 54, height: 54, borderRadius: 18, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
    bloodTypeText: { color: 'white', fontSize: 18, fontWeight: '900' },
    ineligibilityCard: { flexDirection: 'row', backgroundColor: '#FEF2F2', padding: 16, borderRadius: 20, marginBottom: 25, alignItems: 'center', borderWidth: 1, borderColor: '#FEE2E2' },
    ineligibilityTextContent: { marginLeft: 12, flex: 1 },
    ineligibilityTitle: { fontSize: 14, fontWeight: '800', color: '#B91C1C' },
    ineligibilitySub: { fontSize: 12, color: '#DC2626', marginTop: 2 },
    heroCard: { backgroundColor: COLORS.secondary, borderRadius: 32, padding: 24, flexDirection: 'row', alignItems: 'center', marginBottom: 35, elevation: 8 },
    heroTextContent: { flex: 1 },
    heroTitle: { color: 'white', fontSize: 22, fontWeight: '900', marginBottom: 6 },
    heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 20, lineHeight: 18 },
    heroBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, alignSelf: 'flex-start' },
    heroBtnText: { color: 'white', fontWeight: '800', fontSize: 13 },
    heroIconBox: { marginLeft: 10, opacity: 0.2 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.secondary },
    seeAll: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
    mapContainer: { height: 200, borderRadius: 32, overflow: 'hidden', marginBottom: 35, elevation: 4, backgroundColor: 'white' },
    map: { width: '100%', height: '100%' },
    mapPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    customMarker: { backgroundColor: COLORS.primary, padding: 8, borderRadius: 12, borderWidth: 2, borderColor: 'white' },
    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 15 },
    actionCard: { width: (width - 65) / 2, backgroundColor: 'white', borderRadius: 24, padding: 18, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
    iconWrapper: { width: 54, height: 54, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    actionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.secondary },
    activeBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, borderRadius: 20, padding: 16, marginBottom: 20, gap: 12, elevation: 6, shadowColor: COLORS.primary, shadowOpacity: 0.35, shadowRadius: 12 },
    activeBannerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'white', opacity: 0.8 },
    activeBannerTitle: { color: 'white', fontWeight: '800', fontSize: 15 },
    activeBannerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    qrModalContent: { backgroundColor: 'white', borderRadius: 32, padding: 24, width: '100%', alignItems: 'center' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 30 },
    modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
    qrContainer: { padding: 20, backgroundColor: 'white', borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, elevation: 5, marginBottom: 25 },
    qrInstruction: { textAlign: 'center', color: COLORS.text, fontSize: 14, lineHeight: 20, marginBottom: 20 },
    qrDetails: { width: '100%', backgroundColor: COLORS.background, padding: 15, borderRadius: 16, marginBottom: 25 },
    qrDetailText: { fontSize: 13, color: COLORS.secondary, fontWeight: '700', marginBottom: 5 },
    closeBtn: { backgroundColor: COLORS.secondary, paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14 },
    closeBtnText: { color: 'white', fontWeight: '800' },
});