import { db } from "../firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp 
} from "firebase/firestore";

const COLLECTION_NAME = "bloodRequests";

export const requestService = {
  // Récupérer les demandes en temps réel
  subscribeToRequests: (callback) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => {
        const data = doc.data();
        
        // NORMALISATION POUR L'INTERFACE WEB
        return {
          id: doc.id,
          ...data,
          // 1. Date
          date: data.createdAt?.toDate ? data.createdAt.toDate().toISOString().split('T')[0] : (data.date || ""),
          // 2. Statut
          status: data.status === 'PENDING' ? 'En attente' : 
                  data.status === 'ACCEPTED' ? 'Acceptée' :
                  data.status === 'COMPLETED' ? 'Clôturée' :
                  data.status === 'CANCELLED' ? 'Annulée' : 'Clôturée',
          // 3. Groupe Sanguin (Gérer string ou array)
          bloodType: Array.isArray(data.bloodTypes) ? data.bloodTypes.join(", ") : (data.bloodType || "Non spécifié"),
          // 4. Établissement
          target: data.hospital || data.target || "Établissement non précisé",
          // 5. Description / Notes
          description: data.notes || data.description || "Aucune information supplémentaire",
          // 6. Type (HOSPITAL_SOS ou CITIZEN_SOS)
          type: data.type || "HOSPITAL_SOS"
        };
      });
      callback(requests);
    });
  },

  // Ajouter une nouvelle demande (Formatée pour être vue par le Mobile)
  addRequest: async (requestData) => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        ...requestData,
        status: "PENDING",
        urgency: "URGENT",
        acceptedCount: 0,
        createdAt: Timestamp.now(),
        type: "HOSPITAL_SOS",
        requesterId: "ADMIN_PORTAL",
        // Double stockage pour compatibilité totale
        hospital: requestData.target, 
        bloodTypes: requestData.bloodType.split(", ").filter(t => t !== "Tous"),
        notes: requestData.description
      });
      return docRef.id;
    } catch (error) {
      console.error("Erreur lors de l'ajout de la demande:", error);
      throw error;
    }
  },

  closeRequest: async (requestId) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, requestId);
      await updateDoc(docRef, { status: "COMPLETED" });
    } catch (error) {
      console.error("Erreur lors de la clôture:", error);
      throw error;
    }
  },

  // Supprimer une demande
  deleteRequest: async (requestId) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, requestId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      throw error;
    }
  }
};
