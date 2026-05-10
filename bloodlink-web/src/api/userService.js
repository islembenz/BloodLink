import { db } from "../firebaseConfig";
import { 
  collection, 
  onSnapshot, 
  query,
  doc,
  deleteDoc
} from "firebase/firestore";

const COLLECTION_NAME = "users";

export const userService = {
  // Écouter les utilisateurs (donneurs) en temps réel
  subscribeToUsers: (callback) => {
    const q = query(collection(db, COLLECTION_NAME));
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      callback(users);
    });
  },

  // Supprimer un utilisateur de Firestore
  deleteUser: async (userId) => {
    await deleteDoc(doc(db, COLLECTION_NAME, userId));
  }
};
