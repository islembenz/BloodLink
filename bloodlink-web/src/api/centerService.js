import { db } from "../firebaseConfig";
import { 
  collection, 
  onSnapshot, 
  query, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  Timestamp 
} from "firebase/firestore";

const COLLECTION_NAME = "centers";

export const centerService = {
  // Écouter les centres en temps réel
  subscribeToCenters: (callback) => {
    const q = query(collection(db, COLLECTION_NAME));
    return onSnapshot(q, (snapshot) => {
      const centers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(centers);
    });
  },

  // Ajouter un centre
  addCenter: async (centerData) => {
    try {
      await addDoc(collection(db, COLLECTION_NAME), {
        ...centerData,
        createdAt: Timestamp.now()
      });
    } catch (error) {
      console.error("Erreur ajout centre:", error);
      throw error;
    }
  },

  // Modifier un centre
  updateCenter: async (centerId, centerData) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, centerId);
      await updateDoc(docRef, centerData);
    } catch (error) {
      console.error("Erreur modification centre:", error);
      throw error;
    }
  },

  // Supprimer un centre
  deleteCenter: async (centerId) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, centerId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Erreur suppression centre:", error);
      throw error;
    }
  }
};
