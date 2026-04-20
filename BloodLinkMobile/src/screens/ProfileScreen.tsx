import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    SafeAreaView,
    StatusBar,
    Animated,
    TouchableWithoutFeedback,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';

// ─────────────────────────────────────────────
// Interfaces & Types
// ─────────────────────────────────────────────

/**
 * Props du composant ProfileScreen.
 */
export interface ProfileScreenProps {
    onNavigate?: (screen: string) => void;
    onOpenMenu?: () => void;
}

/**
 * Structure d'un badge affiché dans la grille.
 */
interface BadgeData {
    /** Nom de l'icône Feather (ex: 'shield', 'star'). */
    icon: string;
    /** Couleur de fond du badge (ex: '#FEF3C7'). */
    color: string;
    /** Couleur de l'icône (ex: '#D97706'). */
    iconColor: string;
}

// ─────────────────────────────────────────────
// Données statiques
// ─────────────────────────────────────────────

const BADGES: BadgeData[] = [
    { icon: 'shield', color: '#FEF3C7', iconColor: '#D97706' },
    { icon: 'star', color: '#DBEAFE', iconColor: '#2563EB' },
    { icon: 'heart', color: '#FEE2E2', iconColor: '#DC2626' },
    { icon: 'target', color: '#FEF08A', iconColor: '#CA8A04' },
    { icon: 'zap', color: '#F3E8FF', iconColor: '#9333EA' },
    { icon: 'sun', color: '#FFEDD5', iconColor: '#EA580C' },
    { icon: 'activity', color: '#FCE7F3', iconColor: '#DB2777' },
    { icon: 'check-circle', color: '#CCFBF1', iconColor: '#0D9488' },
];

// ─────────────────────────────────────────────
// Composant principal
// ─────────────────────────────────────────────

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate, onOpenMenu }) => {
    const [isAvailable, setIsAvailable] = useState<boolean>(true);
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.95,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="light-content" backgroundColor="#E7000B" />

            {/* En-tête (Header) */}
            <View style={styles.headerContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={onOpenMenu} style={{ marginRight: 16 }}>
                        <Feather name="menu" size={28} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profil</Text>
                </View>
                <TouchableOpacity style={styles.headerSettingsBtn}>
                    <Feather name="settings" size={20} color="#E7000B" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Carte principale superposée ────────────── */}
                <TouchableWithoutFeedback
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    onPress={() => {
                        // Action supplémentaire au clic si besoin
                    }}
                >
                    <Animated.View style={[styles.mainCard, { transform: [{ scale: scaleAnim }] }]}>
                        <View style={styles.userTopRow}>
                            <View style={styles.avatarContainer}>
                                <Text style={styles.avatarText}>MD</Text>
                            </View>

                            <View style={styles.userInfo}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.userName}>Marie Dubois</Text>
                                    <TouchableOpacity style={styles.editBtn}>
                                        <Feather name="edit-2" size={14} color="#6B7280" />
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.locationRow}>
                                    <Feather name="map-pin" size={14} color="#6B7280" />
                                    <Text style={styles.userLocation}>Paris, France</Text>
                                </View>
                            </View>

                            <View style={styles.bloodTypeBadge}>
                                <Text style={styles.bloodTypeText}>O+</Text>
                            </View>
                        </View>

                        {/* Statistiques */}
                        <View style={styles.statsContainer}>
                            <View style={styles.statBlock}>
                                <Ionicons name="heart" size={20} color="#E7000B" />
                                <Text style={styles.statValue}>12</Text>
                                <Text style={styles.statLabel}>Dons totaux</Text>
                            </View>
                            <View style={styles.statBlock}>
                                <Ionicons name="water" size={20} color="#E7000B" />
                                <Text style={styles.statValue}>36</Text>
                                <Text style={styles.statLabel}>Vies sauvées</Text>
                            </View>
                            <View style={styles.statBlock}>
                                <Ionicons name="medal" size={20} color="#E7000B" />
                                <Text style={styles.statValue}>8</Text>
                                <Text style={styles.statLabel}>Badges</Text>
                            </View>
                        </View>
                    </Animated.View>
                </TouchableWithoutFeedback>

                {/* ── Informations personnelles ───────────────── */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Informations</Text>
                        <TouchableOpacity>
                            <Feather name="edit-2" size={16} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.infoRow}>
                        <View style={styles.iconCircle}>
                            <Feather name="mail" size={16} color="#E7000B" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Email</Text>
                            <Text style={styles.infoValue}>marie.dubois@email.com</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <View style={styles.iconCircle}>
                            <Feather name="phone" size={16} color="#E7000B" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Téléphone</Text>
                            <Text style={styles.infoValue}>+33 6 12 34 56 78</Text>
                        </View>
                    </View>

                    <View style={[styles.infoRow, styles.lastRow]}>
                        <View style={styles.iconCircle}>
                            <Feather name="map" size={16} color="#E7000B" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Adresse</Text>
                            <Text style={styles.infoValue}>14 Rue de la Paix, 75002 Paris</Text>
                        </View>
                    </View>
                </View>

                {/* ── Historique de dons ─────────────────────── */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.titleWithIcon}>
                            <Feather name="calendar" size={18} color="#111827" style={styles.titleIcon} />
                            <Text style={styles.cardTitle}>Historique de dons</Text>
                        </View>
                    </View>

                    <View style={styles.historyRow}>
                        <Text style={styles.historyLabel}>Dernier don</Text>
                        <View style={styles.statusBadge}>
                            <View style={styles.statusDot} />
                            <Text style={styles.statusText}>12 Fév 2026</Text>
                        </View>
                    </View>

                    <View style={[styles.historyRow, styles.lastRow]}>
                        <Text style={styles.historyLabel}>Prochain don possible</Text>
                        <View style={styles.alertBadge}>
                            <Text style={styles.alertText}>Dans 46 jours</Text>
                        </View>
                    </View>
                </View>

                {/* ── Badges débloqués ───────────────────────── */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.titleWithIcon}>
                            <Feather name="award" size={18} color="#111827" style={styles.titleIcon} />
                            <Text style={styles.cardTitle}>Badges débloqués</Text>
                        </View>
                    </View>

                    <View style={styles.badgesGrid}>
                        {BADGES.map((badge: BadgeData, index: number) => (
                            <View
                                key={index}
                                style={[styles.badgeItem, { backgroundColor: badge.color }]}
                            >
                                <Feather name={badge.icon} size={24} color={badge.iconColor} />
                            </View>
                        ))}
                    </View>
                </View>

                {/* ── Disponibilité ──────────────────────────── */}
                <View style={styles.card}>
                    <View style={styles.availabilityRow}>
                        <View style={styles.availabilityTextContainer}>
                            <Text style={styles.cardTitle}>Disponibilité</Text>
                            <Text style={styles.availabilitySubtitle}>
                                Visible dans la recherche pour les urgences
                            </Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#D1D5DB', true: '#00C950' }}
                            thumbColor={'#FFFFFF'}
                            ios_backgroundColor="#D1D5DB"
                            onValueChange={(): void => setIsAvailable((prev: boolean) => !prev)}
                            value={isAvailable}
                        />
                    </View>
                </View>

                {/* ── Actions ────────────────────────────────── */}
                <View style={styles.listCard}>
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={styles.listItemText}>Partager mon profil</Text>
                        <Feather name="chevron-right" size={20} color="#6B7280" />
                    </TouchableOpacity>
                    <View style={styles.divider} />
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={styles.listItemText}>Paramètres</Text>
                        <Feather name="chevron-right" size={20} color="#6B7280" />
                    </TouchableOpacity>
                    <View style={styles.divider} />
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={[styles.listItemText, styles.dangerText]}>Déconnexion</Text>
                        <Feather name="log-out" size={20} color="#E7000B" />
                    </TouchableOpacity>
                </View>

                {/* ── Mentions légales ───────────────────────── */}
                <View style={styles.listCard}>
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={styles.listItemText}>Mentions légales</Text>
                        <Feather name="chevron-right" size={20} color="#6B7280" />
                    </TouchableOpacity>
                    <View style={styles.divider} />
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={styles.listItemText}>Politique de confidentialité</Text>
                        <Feather name="chevron-right" size={20} color="#6B7280" />
                    </TouchableOpacity>
                    <View style={styles.divider} />
                    <TouchableOpacity style={styles.listItem}>
                        <Text style={styles.listItemText}>Conditions d'utilisation</Text>
                        <Feather name="chevron-right" size={20} color="#6B7280" />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ProfileScreen;

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    // Header
    headerContainer: {
        backgroundColor: '#E7000B',
        height: 100,
        paddingHorizontal: 20,
        paddingTop: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        zIndex: 10,
        elevation: 10,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    headerSettingsBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        padding: 10,
        borderRadius: 20,
    },
    // Main Card
    mainCard: {
        backgroundColor: '#FFFFFF',
        marginTop: 20,
        marginHorizontal: 16,
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
    },
    userTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    avatarContainer: {
        width: 64,
        height: 64,
        backgroundColor: '#E7000B',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    userInfo: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginRight: 8,
    },
    editBtn: {
        backgroundColor: '#F3F4F6',
        padding: 6,
        borderRadius: 12,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userLocation: {
        fontSize: 14,
        color: '#6B7280',
        marginLeft: 4,
    },
    bloodTypeBadge: {
        backgroundColor: '#FEE2E2',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    bloodTypeText: {
        color: '#E7000B',
        fontWeight: 'bold',
        fontSize: 16,
    },
    // Statistiques
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#F9FAFB',
        borderRadius: 16,
        padding: 16,
    },
    statBlock: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginVertical: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    // Cartes standards
    card: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        padding: 20,
        flexDirection: 'column',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    titleWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    titleIcon: {
        marginRight: 8,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    // Lignes d'informations
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    lastRow: {
        marginBottom: 0,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    infoLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '500',
    },
    // Historique de dons
    historyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    historyLabel: {
        fontSize: 14,
        color: '#111827',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#00C950',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: '#111827',
        fontWeight: '500',
    },
    alertBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    alertText: {
        fontSize: 12,
        color: '#2563EB',
        fontWeight: 'bold',
    },
    // Badges (Grille)
    badgesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    badgeItem: {
        width: '22%',
        aspectRatio: 1,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    // Disponibilité
    availabilityRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    availabilityTextContainer: {
        flex: 1,
        paddingRight: 16,
    },
    availabilitySubtitle: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 4,
        lineHeight: 18,
    },
    // Listes de paramètres
    listCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        overflow: 'hidden',
    },
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    listItemText: {
        fontSize: 16,
        color: '#111827',
    },
    dangerText: {
        color: '#E7000B',
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginHorizontal: 16,
    },
});