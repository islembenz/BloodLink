import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { auth, db } from '../api/firebaseConfig';
import {
  collection, query, where, onSnapshot,
  getDoc, doc, collectionGroup
} from 'firebase/firestore';

const COLORS = {
  primary: '#E63946', secondary: '#1D3557', background: '#F8FAFC',
  white: '#FFFFFF', muted: '#64748B', success: '#10B981'
};

export default function InboxScreen({ onOpenChat }: { onOpenChat: (chatId: string, otherUserId: string, name: string) => void }) {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = auth.currentUser;

  // Amélioration de la logique de scan pour l'Inbox
  useEffect(() => {
     const user = auth.currentUser;
     if(!user) return;

     // Helper: fetch a user's real name from the 'users' collection
     const fetchUserName = async (uid: string): Promise<string> => {
        if (!uid) return 'Utilisateur';
        try {
           const snap = await getDoc(doc(db, 'users', uid));
           if (snap.exists()) {
              const d = snap.data();
              return d.fullName || d.displayName || d.name || 'Utilisateur';
           }
        } catch (_) {}
        return 'Utilisateur';
     };

     // On va chercher les acceptations (qui créent les chats)
     const unsub = onSnapshot(collectionGroup(db, 'acceptances'), async (snap) => {
        const list: any[] = [];
        for(const d of snap.docs) {
           const data = d.data();
           const reqId = d.ref.parent.parent?.id;
           if (!reqId) continue;

           // Si je suis le donneur OU le demandeur de cette acceptation
           const isMyDonation = data.donorId === user.uid;

           // Vérifier si c'est ma demande
           let isMyRequest = false;
           let requesterId: string | undefined;
           let bloodType: string | undefined;
           const reqDoc = await getDoc(doc(db, 'bloodRequests', reqId));
           if (reqDoc.exists()) {
              requesterId = reqDoc.data().requesterId;
              bloodType   = reqDoc.data().bloodType;
              isMyRequest = requesterId === user.uid;
           }

           if (isMyDonation || isMyRequest) {
              const chatId  = `${reqId}_${data.donorId}`;
              // The "other" user: if I'm the donor → it's the requester; if I'm the requester → it's the donor
              const otherId = isMyDonation ? requesterId : data.donorId;

              // Always fetch the real name from Firestore users collection
              const otherName = otherId ? await fetchUserName(otherId) : 'Utilisateur';

              list.push({
                 id: chatId,
                 otherId,
                 otherName,
                 bloodType,
                 lastMsg: "Cliquez pour discuter",
                 time: "Actif"
              });
           }
        }
        setChats(list);
        setLoading(false);
     });

     return () => unsub();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messagerie</Text>
        <TouchableOpacity style={styles.searchBtn}>
          <Icon name="magnify" size={24} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={COLORS.primary} size="large" /></View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="message-off-outline" size={80} color={COLORS.muted + '30'} />
              <Text style={styles.emptyTitle}>Aucune conversation</Text>
              <Text style={styles.emptySub}>Les discussions apparaîtront dès qu'un don sera accepté.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.chatCard} onPress={() => onOpenChat(item.id, item.otherId, item.otherName)}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.otherName[0]}</Text>
                <View style={styles.onlineBadge} />
              </View>
              <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                  <Text style={styles.chatName}>{item.otherName}</Text>
                  <Text style={styles.chatTime}>{item.time}</Text>
                </View>
                <Text style={styles.lastMsg} numberOfLines={1}>Conversation pour un don {item.bloodType}</Text>
              </View>
              <Icon name="chevron-right" size={20} color={COLORS.muted} />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.white },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 25, paddingTop: 20, marginBottom: 15 },
  headerTitle:  { fontSize: 28, fontWeight: '900', color: COLORS.secondary, letterSpacing: -0.5 },
  searchBtn:    { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list:         { paddingHorizontal: 20, paddingBottom: 100 },
  
  chatCard:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  avatar:       { width: 56, height: 56, borderRadius: 20, backgroundColor: COLORS.secondary, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText:   { color: 'white', fontSize: 20, fontWeight: '800' },
  onlineBadge:  { width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.success, position: 'absolute', bottom: -2, right: -2, borderWidth: 3, borderColor: 'white' },
  
  chatInfo:     { flex: 1, marginRight: 10 },
  chatHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chatName:     { fontSize: 16, fontWeight: '800', color: COLORS.secondary },
  chatTime:     { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
  lastMsg:      { fontSize: 14, color: COLORS.muted, fontWeight: '500' },
  
  empty:        { alignItems: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyTitle:   { fontSize: 20, fontWeight: '800', color: COLORS.secondary, marginTop: 20 },
  emptySub:     { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 },
});