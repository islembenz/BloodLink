import { db } from "../firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp 
} from "firebase/firestore";

const COLLECTION_NAME = "blood_requests";

export const requestService = {
  // Récupérer les demandes en temps réel
  subscribeToRequests: (callback) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Conversion de la date Firestore en string pour l'affichage
        date: doc.data().createdAt?.toDate().toISOString().split('T')[0] || ""
      }));
      callback(requests);
    });
  },

  // Ajouter une nouvelle demande
  addRequest: async (requestData) => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...requestData,
        status: "En attente",
        acceptedCount: 0,
        createdAt: Timestamp.now()
      });
      return docRef.id;
    } catch (error) {
      console.error("Erreur lors de l'ajout de la demande:", error);
      throw error;
    }
  },

  // Clôturer une demande
  closeRequest: async (requestId) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, requestId);
      await updateDoc(docRef, {
        status: "Clôturée"
      });
    } catch (error) {
      console.error("Erreur lors de la clôture de la demande:", error);
      throw error;
    }
  }
};
