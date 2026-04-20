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

// ALIGNEMENT MOBILE : Utilisation du même nom de collection
const COLLECTION_NAME = "bloodRequests";

export const requestService = {
  // Récupérer les demandes en temps réel
  subscribeToRequests: (callback) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Conversion de la date Firestore en string pour l'affichage Web
          date: data.createdAt?.toDate().toISOString().split('T')[0] || "",
          // Mapping du statut PENDING vers "En attente" pour l'affichage Web
          status: data.status === 'PENDING' ? 'En attente' : 'Clôturée'
        };
      });
      callback(requests);
    });
  },

  // Ajouter une nouvelle demande (Formatée pour le Mobile)
  addRequest: async (requestData) => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...requestData,
        // ALIGNEMENT MOBILE : Statut PENDING
        status: "PENDING",
        // ALIGNEMENT MOBILE : Urgence par défaut si non spécifiée
        urgency: "URGENT",
        // On garde les compteurs pour le Web
        acceptedCount: 0,
        createdAt: Timestamp.now(),
        // Identifier que ça vient de l'hôpital
        type: "HOSPITAL_SOS",
        requesterId: "ADMIN_PORTAL",
        hospital: requestData.target // Le mobile utilise le champ 'hospital'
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
        status: "COMPLETED" // ALIGNEMENT MOBILE
      });
    } catch (error) {
      console.error("Erreur lors de la clôture:", error);
      throw error;
    }
  }
};
