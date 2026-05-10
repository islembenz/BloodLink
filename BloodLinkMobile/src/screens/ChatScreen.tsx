import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, Image,
  FlatList, KeyboardAvoidingView, Platform, StatusBar, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { auth, db } from '../api/firebaseConfig';
import {
  collection, addDoc, onSnapshot, orderBy,
  query, serverTimestamp, getDoc, doc
} from 'firebase/firestore';

const COLORS = {
  primary: '#E63946', secondary: '#1D3557', background: '#F8FAFC',
  white: '#FFFFFF', muted: '#64748B', bubble: '#EFF6FF'
};

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  createdAt: any;
}

export default function ChatScreen({
  chatId,
  otherUserName = 'Utilisateur',
  otherUserId,
  onBack,
}: {
  chatId: string;
  otherUserName?: string;
  otherUserId?: string;
  onBack: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText]         = useState('');
  const [sending, setSending]   = useState(false);
  const [loading, setLoading]   = useState(true);
  const flatRef = useRef<FlatList>(null);

  const currentUser = auth.currentUser;

  const [otherUserGender, setOtherUserGender] = useState('male');
  const [currentUserGender, setCurrentUserGender] = useState('male');

  // Écoute temps réel des messages
  useEffect(() => {
    if (!chatId) return;

    // Charger les infos du destinataire (sexe pour l'avatar)
    if (otherUserId) {
      getDoc(doc(db, 'users', otherUserId)).then((snap: any) => {
        if (snap.exists()) setOtherUserGender(snap.data().gender || 'male');
      });
    }
    
    // Charger les infos de l'utilisateur actuel
    if (currentUser) {
      getDoc(doc(db, 'users', currentUser.uid)).then((snap: any) => {
        if (snap.exists()) setCurrentUserGender(snap.data().gender || 'male');
      });
    }

    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, snap => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as Message));
      setMessages(msgs);
      setLoading(false);
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return () => unsub();
  }, [chatId, otherUserId]);

  const handleSend = async () => {
    if (!text.trim() || !currentUser) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        text:       text.trim(),
        senderId:   currentUser.uid,
        senderName: currentUser.displayName || 'Moi',
        createdAt:  serverTimestamp(),
      });
      setText('');
    } catch (e) {
      console.log('Send error:', e);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts: any) => {
    if (!ts?.toDate) return '';
    const d = ts.toDate();
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === currentUser?.uid;
    return (
      <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
        {!isMe && (
          <Image 
            source={{ uri: `https://api.dicebear.com/7.x/avataaars/png?seed=${item.senderName || 'User'}_${otherUserGender === 'Femme' ? 'female' : 'male'}&backgroundColor=b6e3f4,c0aede,d1d4f9` }} 
            style={styles.avatarImage} 
          />
        )}
        {isMe && (
           <Image 
             source={{ uri: `https://api.dicebear.com/7.x/avataaars/png?seed=${item.senderName || 'Moi'}_${currentUserGender === 'Femme' ? 'female' : 'male'}&backgroundColor=b6e3f4,c0aede,d1d4f9` }} 
             style={[styles.avatarImage, { marginLeft: 8 }]} 
           />
        )}
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          {!isMe && <Text style={styles.senderName}>{item.senderName}</Text>}
          <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>{item.text}</Text>
          <Text style={[styles.timeText, isMe && { color: 'rgba(255,255,255,0.6)' }]}>
            {formatTime(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.onlineDot} />
          <Text style={styles.headerName}>{otherUserName}</Text>
        </View>
        <Icon name="shield-check" size={20} color="rgba(255,255,255,0.6)" />
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <KeyboardAvoidingView 
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <FlatList
            ref={flatRef}
            data={messages}
            keyExtractor={m => m.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Icon name="message-text-outline" size={50} color={COLORS.muted + '40'} />
                <Text style={styles.emptyChatText}>Commencez la conversation</Text>
              </View>
            }
          />

          {/* Zone de saisie */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Votre message..."
              placeholderTextColor={COLORS.muted}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!text.trim() || sending) && { opacity: 0.5 }]}
              onPress={handleSend}
              disabled={!text.trim() || sending}
            >
              {sending
                ? <ActivityIndicator color="white" size="small" />
                : <Icon name="send" size={20} color="white" />
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  header:       { backgroundColor: COLORS.secondary, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  backBtn:      { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  headerInfo:   { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  onlineDot:    { width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981', borderWidth: 2, borderColor: 'white' },
  headerName:   { color: 'white', fontWeight: '800', fontSize: 17 },

  loading:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messageList:  { padding: 16, paddingBottom: 8 },

  bubbleRow:    { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12, gap: 8 },
  bubbleRowMe:  { flexDirection: 'row-reverse' },

  avatarImage:  { width: 32, height: 32, borderRadius: 10 },

  bubble:       { maxWidth: '75%', borderRadius: 18, padding: 12 },
  bubbleMe:     { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleThem:   { backgroundColor: 'white', borderBottomLeftRadius: 4, elevation: 1 },

  senderName:   { fontSize: 11, fontWeight: '700', color: COLORS.muted, marginBottom: 4 },
  bubbleText:   { fontSize: 15, color: COLORS.secondary, lineHeight: 20 },
  bubbleTextMe: { color: 'white' },
  timeText:     { fontSize: 10, color: COLORS.muted, marginTop: 4, alignSelf: 'flex-end' },

  emptyChat:    { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyChatText:{ color: COLORS.muted, fontWeight: '600', fontSize: 15 },

  inputRow:     { flexDirection: 'row', alignItems: 'flex-end', padding: 12, paddingBottom: 20, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#F1F5F9', gap: 10 },
  input:        { flex: 1, backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: COLORS.secondary, maxHeight: 100 },
  sendBtn:      { width: 46, height: 46, backgroundColor: COLORS.primary, borderRadius: 16, justifyContent: 'center', alignItems: 'center', elevation: 4 },
});