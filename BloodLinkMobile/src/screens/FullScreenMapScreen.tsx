import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    ActivityIndicator,
    Modal,
    Linking
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { db, auth } from '../api/firebaseConfig';
import { collection, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { normalizeAlgerianPhone } from '../utils/phoneUtils';

const { width, height } = Dimensions.get('window');

const COLORS = {
    primary: '#E63946',
    secondary: '#1D3557',
    background: '#F8FAFC',
    white: '#FFFFFF',
    text: '#1E293B',
    muted: '#64748B',
    success: '#10B981',
};

interface FullScreenMapScreenProps {
    onBack: () => void;
    onNavigateToChat?: (chatId: string, otherUserId: string, otherUserName: string) => void;
}

export default function FullScreenMapScreen({ onBack, onNavigateToChat }: FullScreenMapScreenProps) {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [mapPoints, setMapPoints] = useState<any[]>([]);
    const [selectedDonor, setSelectedDonor] = useState<any | null>(null);

    useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            const loc = await Location.getCurrentPositionAsync({});
            setLocation(loc);
        })();
    }, []);

    useEffect(() => {
        if (!location) return; // Wait until we have a location to place donors around it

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
                console.error('Error fetching donors:', error);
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

    const getBloodTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            'A+': '#E63946', 'A-': '#C1121F',
            'B+': '#457B9D', 'B-': '#1D3557',
            'AB+': '#A855F7', 'AB-': '#7C3AED',
            'O+': '#10B981', 'O-': '#059669',
        };
        return colors[type] || COLORS.primary;
    };

    const handleCall = (phone?: string) => {
        if (phone) Linking.openURL(`tel:${normalizeAlgerianPhone(phone)}`);
    };

    const handleWhatsApp = (phone?: string) => {
        if (phone) Linking.openURL(`https://wa.me/${normalizeAlgerianPhone(phone)}`);
    };

    const handleChat = (donor: any) => {
        const currentUser = auth.currentUser;
        if (!currentUser) return;
        const ids = [currentUser.uid, donor.id].sort();
        const chatId = `${ids[0]}_${ids[1]}`;
        setSelectedDonor(null); // Close modal
        onNavigateToChat?.(chatId, donor.id, donor.fullName || 'Donneur');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

            {location ? (
                <MapView
                    style={styles.map}
                    initialRegion={{
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        latitudeDelta: 0.08,
                        longitudeDelta: 0.08,
                    }}
                    showsUserLocation
                    showsMyLocationButton={false}
                    mapPadding={{ top: 100, right: 50, left: 50, bottom: 50 }}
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
                                style={isDonor ? { zIndex: 99 } : {}}
                                onPress={() => {
                                    if (isDonor) setSelectedDonor(point);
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
                </MapView>
            ) : (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            )}

            <TouchableOpacity style={styles.backButton} onPress={onBack}>
                <Icon name="arrow-left" size={22} color={COLORS.secondary} />
            </TouchableOpacity>

            <View style={styles.titlePill}>
                <Icon name="map-marker-radius" size={18} color={COLORS.primary} />
                <Text style={styles.titleText}>Points de Collecte & Donneurs</Text>
            </View>

            {/* Donor Profile Modal */}
            <Modal visible={!!selectedDonor} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    {selectedDonor && (
                        <View style={styles.donorModalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Profil du Donneur</Text>
                                <TouchableOpacity onPress={() => setSelectedDonor(null)}>
                                    <Icon name="close" size={24} color={COLORS.secondary} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.donorProfileTop}>
                                <View style={[styles.avatar, { backgroundColor: getBloodTypeColor(selectedDonor.bloodType) + '15' }]}>
                                    <Text style={[styles.avatarText, { color: getBloodTypeColor(selectedDonor.bloodType) }]}>
                                        {selectedDonor.fullName?.charAt(0)?.toUpperCase() || '?'}
                                    </Text>
                                </View>
                                <View style={styles.donorModalInfo}>
                                    <Text style={styles.donorModalName}>{selectedDonor.fullName}</Text>
                                    <View style={[styles.bloodBadge, { backgroundColor: getBloodTypeColor(selectedDonor.bloodType) }]}>
                                        <Text style={styles.bloodBadgeText}>{selectedDonor.bloodType}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.donorStatsRow}>
                                <View style={styles.statItem}>
                                    <Icon name="water" size={16} color={COLORS.primary} />
                                    <Text style={styles.statValue}>{selectedDonor.donationCount || 0}</Text>
                                    <Text style={styles.statLabel}>dons</Text>
                                </View>
                                <View style={styles.statDivider} />
                                <View style={styles.statItem}>
                                    <Icon name="email-outline" size={16} color={COLORS.secondary} />
                                    <Text style={styles.statValue} numberOfLines={1}>{selectedDonor.email || 'N/A'}</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.chatBtn}
                                onPress={() => handleChat(selectedDonor)}
                            >
                                <Icon name="message-text-outline" size={18} color="white" />
                                <Text style={styles.chatBtnText}>Envoyer un message</Text>
                            </TouchableOpacity>

                            <View style={styles.donorActions}>
                                {selectedDonor.phone ? (
                                    <>
                                        <TouchableOpacity
                                            style={styles.callBtn}
                                            onPress={() => handleCall(selectedDonor.phone)}
                                        >
                                            <Icon name="phone" size={18} color={COLORS.secondary} />
                                            <Text style={styles.callBtnText}>Appeler</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.whatsappBtn}
                                            onPress={() => handleWhatsApp(selectedDonor.phone)}
                                        >
                                            <Icon name="whatsapp" size={18} color="white" />
                                            <Text style={styles.whatsappBtnText}>WhatsApp</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <View style={styles.noContactBox}>
                                        <Icon name="phone-off" size={16} color={COLORS.muted} />
                                        <Text style={styles.noContactText}>Téléphone non disponible</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    map: { width: width, height: height, position: 'absolute' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    markerWrapper: { alignItems: 'center', justifyContent: 'center', padding: 10 },
    bubbleContainer: { alignItems: 'center' },
    nameBubble: {
        backgroundColor: 'white', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
        borderWidth: 1, borderColor: '#E2E8F0', marginBottom: -2, zIndex: 2,
        elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    },
    nameText: { fontSize: 10, fontWeight: 'bold', color: COLORS.secondary },
    iconBox: {
        width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: 'white', elevation: 4, zIndex: 1,
    },
    arrow: {
        width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8,
        borderLeftColor: 'transparent', borderRightColor: 'transparent', marginTop: -1,
    },

    backButton: {
        position: 'absolute', top: 54, left: 20, width: 44, height: 44, borderRadius: 16,
        backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', elevation: 8
    },
    titlePill: {
        position: 'absolute', top: 56, alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'white', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, elevation: 6, gap: 8
    },
    titleText: { fontSize: 15, fontWeight: '800', color: COLORS.secondary },

    // Modal Styles
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    donorModalContent: {
        backgroundColor: 'white', borderTopLeftRadius: 32, borderTopRightRadius: 32,
        padding: 24, paddingBottom: 40, width: '100%', elevation: 10
    },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.secondary },
    
    donorProfileTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    avatar: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarText: { fontSize: 24, fontWeight: '900' },
    donorModalInfo: { flex: 1 },
    donorModalName: { fontSize: 18, fontWeight: '900', color: COLORS.secondary, marginBottom: 8 },
    bloodBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    bloodBadgeText: { color: 'white', fontWeight: '800', fontSize: 14 },

    donorStatsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 16, padding: 12, marginBottom: 20 },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
    statValue: { fontSize: 13, fontWeight: '800', color: COLORS.secondary, flexShrink: 1 },
    statLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
    statDivider: { width: 1, height: 20, backgroundColor: '#E2E8F0', marginHorizontal: 10 },

    chatBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50,
        borderRadius: 16, backgroundColor: COLORS.secondary, gap: 8, marginBottom: 12,
        elevation: 3
    },
    chatBtnText: { fontSize: 15, fontWeight: '800', color: 'white' },
    
    donorActions: { flexDirection: 'row', gap: 12 },
    callBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 46,
        borderRadius: 14, borderWidth: 1.5, borderColor: '#E2E8F0', gap: 6, backgroundColor: COLORS.white,
    },
    callBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.secondary },
    whatsappBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 46,
        borderRadius: 14, backgroundColor: '#25D366', gap: 6,
    },
    whatsappBtnText: { fontSize: 14, fontWeight: '700', color: 'white' },
    noContactBox: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        height: 46, backgroundColor: COLORS.background, borderRadius: 14,
    },
    noContactText: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
});