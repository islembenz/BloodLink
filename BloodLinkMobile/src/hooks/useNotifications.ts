import { useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, collectionGroup, getDoc, doc } from 'firebase/firestore';
import { auth, db } from '../api/firebaseConfig';
import { useInAppNotification } from '../context/NotificationContext';

export const useNotifications = (userLoggedIn: boolean) => {
  const { showNotification } = useInAppNotification();
  
  const activeChatListeners = useRef<{ [chatId: string]: () => void }>({});
  const initialLoadComplete = useRef({
    requests: false,
    chats: {} as { [chatId: string]: boolean }
  });

  // 1. Écouteur pour les alertes urgentes
  useEffect(() => {
    const user = auth.currentUser;
    if (!user || !userLoggedIn) return;

    const q = query(
      collection(db, 'bloodRequests'),
      where('urgency', '==', 'URGENT'),
      where('status', '==', 'PENDING')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      if (!initialLoadComplete.current.requests) {
        initialLoadComplete.current.requests = true;
        return; // Ignorer les données initiales
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          // Ne pas s'auto-notifier
          if (data.requesterId !== user.uid) {
            showNotification(
              "🚨 Alerte Sang Urgente !",
              `Besoin de sang ${data.bloodTypes?.join(', ') || ''} à ${data.hospital}. Aidez-nous !`,
              "urgent"
            );
          }
        }
      });
    });

    return () => unsub();
  }, [userLoggedIn, showNotification]);

  // 2. Écouteur pour les nouveaux messages
  useEffect(() => {
    const user = auth.currentUser;
    if (!user || !userLoggedIn) return;

    // Récupérer la liste des chats où l'utilisateur est impliqué
    const unsubAcceptances = onSnapshot(collectionGroup(db, 'acceptances'), async (snap) => {
      for (const d of snap.docs) {
        const data = d.data();
        const reqId = d.ref.parent.parent?.id;
        if (!reqId) continue;

        let isMyDonation = data.donorId === user.uid;
        let isMyRequest = false;
        
        const reqDoc = await getDoc(doc(db, 'bloodRequests', reqId));
        if (reqDoc.exists()) {
           isMyRequest = reqDoc.data().requesterId === user.uid;
        }

        if (isMyDonation || isMyRequest) {
          const chatId = `${reqId}_${data.donorId}`;
          
          // Si on n'écoute pas déjà ce chat, on ajoute un listener
          if (!activeChatListeners.current[chatId]) {
            const qMsgs = query(collection(db, 'chats', chatId, 'messages'));
            const unsubChat = onSnapshot(qMsgs, (msgSnap) => {
              if (!initialLoadComplete.current.chats[chatId]) {
                initialLoadComplete.current.chats[chatId] = true;
                return;
              }

              msgSnap.docChanges().forEach((change) => {
                if (change.type === 'added') {
                  const msgData = change.doc.data();
                  if (msgData.senderId !== user.uid) {
                    showNotification(
                      `Nouveau message de ${msgData.senderName || 'Utilisateur'}`,
                      msgData.text,
                      "message"
                    );
                  }
                }
              });
            });

            activeChatListeners.current[chatId] = unsubChat;
          }
        }
      }
    });

    return () => {
      unsubAcceptances();
      // Nettoyer tous les listeners de chats
      Object.values(activeChatListeners.current).forEach(unsub => unsub());
      activeChatListeners.current = {};
    };
  }, [userLoggedIn, showNotification]);
};
