import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Animated,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { auth, db } from '../api/firebaseConfig';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { normalizeAlgerianPhone } from '../utils/phoneUtils';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  secondary: '#1D3557',
  background: '#F8FAFC',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  accent: '#A8DADC',
  success: '#10B981',
  warning: '#F59E0B',
};

const BLOOD_TYPES = ['Tous', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

interface DonorUser {
  id: string;
  fullName: string;
  bloodType: string;
  phone?: string;
  email?: string;
  role?: string;
  donationCount?: number;
  createdAt?: any;
}

export default function SearchDonorsScreen({ onBack, onNavigateToChat }: { onBack?: () => void, onNavigateToChat?: (chatId: string, otherUserId: string, otherUserName: string) => void }) {
  const [donors, setDonors] = useState<DonorUser[]>([]);
  const [filteredDonors, setFilteredDonors] = useState<DonorUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodType, setSelectedBloodType] = useState('Tous');
  const [sortBy, setSortBy] = useState<'name' | 'donations'>('name');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Fetch all donors from Firestore
  useEffect(() => {
    const fetchDonors = async () => {
      try {
        setLoading(true);
        const currentUser = auth.currentUser;
        const q = query(
          collection(db, 'users'),
          where('role', '==', 'donor'),
        );
        const snapshot = await getDocs(q);
        const donorsList: DonorUser[] = [];
        snapshot.forEach((doc) => {
          // Exclude the current user from the results
          if (currentUser && doc.id === currentUser.uid) return;
          donorsList.push({ id: doc.id, ...doc.data() } as DonorUser);
        });
        setDonors(donorsList);
        setFilteredDonors(donorsList);
      } catch (error) {
        console.error('Error fetching donors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDonors();

    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  // Filter and sort donors whenever search/filter criteria change
  useEffect(() => {
    let results = [...donors];

    // Filter by blood type
    if (selectedBloodType !== 'Tous') {
      results = results.filter((d) => d.bloodType === selectedBloodType);
    }

    // Filter by search query (name)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      results = results.filter((d) =>
        d.fullName?.toLowerCase().includes(q) ||
        d.email?.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === 'name') {
      results.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
    } else {
      results.sort((a, b) => (b.donationCount || 0) - (a.donationCount || 0));
    }

    setFilteredDonors(results);
  }, [searchQuery, selectedBloodType, sortBy, donors]);

  const getBloodTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'A+': '#E63946', 'A-': '#C1121F',
      'B+': '#457B9D', 'B-': '#1D3557',
      'AB+': '#A855F7', 'AB-': '#7C3AED',
      'O+': '#10B981', 'O-': '#059669',
    };
    return colors[type] || COLORS.primary;
  };

  const getDonorLevel = (count: number) => {
    if (count >= 50) return { label: 'Légende', icon: 'crown', color: '#7C3AED' };
    if (count >= 20) return { label: 'Gardien', icon: 'shield-star', color: '#3B82F6' };
    if (count >= 10) return { label: 'Héros', icon: 'star', color: '#F59E0B' };
    if (count >= 5) return { label: 'Régulier', icon: 'heart', color: '#FB7185' };
    if (count >= 1) return { label: 'Débutant', icon: 'medal', color: '#10B981' };
    return { label: 'Nouveau', icon: 'account-outline', color: COLORS.muted };
  };

  const handleCall = (phone?: string) => {
    if (phone) {
      Linking.openURL(`tel:${normalizeAlgerianPhone(phone)}`);
    }
  };

  const handleWhatsApp = (phone?: string) => {
    if (phone) {
      Linking.openURL(`https://wa.me/${normalizeAlgerianPhone(phone)}`);
    }
  };

  const handleChat = (donor: DonorUser) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    // Generate a consistent chatId from both user IDs (sorted for consistency)
    const ids = [currentUser.uid, donor.id].sort();
    const chatId = `${ids[0]}_${ids[1]}`;
    onNavigateToChat?.(chatId, donor.id, donor.fullName || 'Donneur');
  };

  const renderDonorCard = (donor: DonorUser, index: number) => {
    const level = getDonorLevel(donor.donationCount || 0);
    const btColor = getBloodTypeColor(donor.bloodType);

    return (
      <Animated.View
        key={donor.id}
        style={[
          styles.donorCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Card Header */}
        <View style={styles.donorCardHeader}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: btColor + '15' }]}>
              <Text style={[styles.avatarText, { color: btColor }]}>
                {donor.fullName?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
            <View style={[styles.onlineIndicator, { backgroundColor: COLORS.success }]} />
          </View>

          <View style={styles.donorInfo}>
            <Text style={styles.donorName} numberOfLines={1}>{donor.fullName || 'Utilisateur'}</Text>
            <View style={styles.levelRow}>
              <Icon name={level.icon as any} size={14} color={level.color} />
              <Text style={[styles.levelText, { color: level.color }]}>{level.label}</Text>
            </View>
          </View>

          <View style={[styles.bloodBadge, { backgroundColor: btColor }]}>
            <Text style={styles.bloodBadgeText}>{donor.bloodType}</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.donorStatsRow}>
          <View style={styles.statItem}>
            <Icon name="water" size={16} color={COLORS.primary} />
            <Text style={styles.statValue}>{donor.donationCount || 0}</Text>
            <Text style={styles.statLabel}>dons</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Icon name="email-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.statValue} numberOfLines={1}>{donor.email || 'N/A'}</Text>
          </View>
        </View>

        {/* Actions - Messagerie interne (toujours visible) */}
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() => handleChat(donor)}
          activeOpacity={0.8}
        >
          <Icon name="message-text-outline" size={18} color="white" />
          <Text style={styles.chatBtnText}>Envoyer un message</Text>
        </TouchableOpacity>

        {/* Actions - Appel & WhatsApp */}
        <View style={styles.donorActions}>
          {donor.phone ? (
            <>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => handleCall(donor.phone)}
                activeOpacity={0.8}
              >
                <Icon name="phone" size={18} color={COLORS.secondary} />
                <Text style={styles.callBtnText}>Appeler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.whatsappBtn}
                onPress={() => handleWhatsApp(donor.phone)}
                activeOpacity={0.8}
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
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
            <Icon name="arrow-left" size={24} color={COLORS.secondary} />
          </TouchableOpacity>
          <View style={styles.headerTitleBox}>
            <Text style={styles.headerTitle}>Trouver un Donneur</Text>
            <Text style={styles.headerSubtitle}>
              {filteredDonors.length} donneur{filteredDonors.length !== 1 ? 's' : ''} trouvé{filteredDonors.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.headerIconBox}>
            <Icon name="account-search" size={28} color={COLORS.primary} />
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Icon name="magnify" size={22} color={COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par nom ou email..."
            placeholderTextColor={COLORS.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Icon name="close-circle" size={20} color={COLORS.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Blood Type Filter */}
      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <Icon name="water-outline" size={18} color={COLORS.secondary} />
          <Text style={styles.filterTitle}>Groupe Sanguin</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bloodFilterScroll}
        >
          {BLOOD_TYPES.map((type) => {
            const isActive = selectedBloodType === type;
            const chipColor = type === 'Tous' ? COLORS.secondary : getBloodTypeColor(type);
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.bloodChip,
                  isActive && { backgroundColor: chipColor, borderColor: chipColor },
                ]}
                onPress={() => setSelectedBloodType(type)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.bloodChipText,
                    isActive && { color: 'white' },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort Buttons */}
        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Trier par :</Text>
          <TouchableOpacity
            style={[styles.sortChip, sortBy === 'name' && styles.sortChipActive]}
            onPress={() => setSortBy('name')}
          >
            <Icon name="sort-alphabetical-ascending" size={16} color={sortBy === 'name' ? 'white' : COLORS.muted} />
            <Text style={[styles.sortChipText, sortBy === 'name' && styles.sortChipTextActive]}>Nom</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sortChip, sortBy === 'donations' && styles.sortChipActive]}
            onPress={() => setSortBy('donations')}
          >
            <Icon name="trending-up" size={16} color={sortBy === 'donations' ? 'white' : COLORS.muted} />
            <Text style={[styles.sortChipText, sortBy === 'donations' && styles.sortChipTextActive]}>Dons</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Donors List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Recherche des donneurs...</Text>
          </View>
        ) : filteredDonors.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBox}>
              <Icon name="account-search-outline" size={64} color={COLORS.muted + '40'} />
            </View>
            <Text style={styles.emptyTitle}>Aucun donneur trouvé</Text>
            <Text style={styles.emptySub}>
              Essayez de modifier vos critères de recherche ou de changer le groupe sanguin.
            </Text>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => {
                setSearchQuery('');
                setSelectedBloodType('Tous');
              }}
              activeOpacity={0.8}
            >
              <Icon name="refresh" size={18} color="white" />
              <Text style={styles.resetBtnText}>Réinitialiser les filtres</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredDonors.map((donor, index) => renderDonorCard(donor, index))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ── Header ──────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleBox: {
    flex: 1,
    marginLeft: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.secondary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 2,
  },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Search Bar ──────────────────────────────────────────────────────
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '600',
    marginLeft: 10,
  },

  // ── Filter Section ──────────────────────────────────────────────────
  filterSection: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 5,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bloodFilterScroll: {
    paddingBottom: 5,
    gap: 8,
  },
  bloodChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  bloodChipText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.secondary,
  },

  // ── Sort ────────────────────────────────────────────────────────────
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 10,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  sortChipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
  },
  sortChipTextActive: {
    color: 'white',
  },

  // ── Scroll Content ──────────────────────────────────────────────────
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 120,
  },

  // ── Donor Card ──────────────────────────────────────────────────────
  donorCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  donorCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '900',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: COLORS.white,
  },
  donorInfo: {
    flex: 1,
    marginLeft: 14,
  },
  donorName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.secondary,
    letterSpacing: -0.3,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 5,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bloodBadge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bloodBadgeText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '900',
  },

  // ── Donor Stats ─────────────────────────────────────────────────────
  donorStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.secondary,
    flexShrink: 1,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 10,
  },

  // ── Donor Actions ───────────────────────────────────────────────────
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.secondary,
    gap: 8,
    marginBottom: 10,
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  chatBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: 'white',
  },
  donorActions: {
    flexDirection: 'row',
    gap: 10,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 6,
    backgroundColor: COLORS.white,
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 14,
    backgroundColor: '#25D366',
    gap: 6,
  },
  whatsappBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
  },
  noContactBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 42,
    backgroundColor: COLORS.background,
    borderRadius: 14,
  },
  noContactText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
  },

  // ── Loading & Empty States ──────────────────────────────────────────
  loadingBox: {
    alignItems: 'center',
    marginTop: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: COLORS.muted,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 30,
  },
  emptyIconBox: {
    width: 120,
    height: 120,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.secondary,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  resetBtnText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 14,
  },
});
