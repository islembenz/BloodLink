import { db } from "../firebaseConfig";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc 
} from "firebase/firestore";

const COLLECTION_NAME = "donations";

export const donationService = {
  // Écouter les dons en temps réel
  subscribeToDonations: (callback) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy("date", "desc"));
    return onSnapshot(q, (snapshot) => {
      const donations = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Normalisation pour l'interface Web
          donor: data.donor || data.donorName || data.displayName || "Donneur Anonyme",
          date: data.date?.toDate ? data.date.toDate().toISOString().split('T')[0] : (data.date || ""),
          hospital: data.hospital || data.target || "Centre non précisé",
          phone: data.phone || data.phoneNumber || "Non renseigné",
          city: data.city || "N/A"
        };
      });
      callback(donations);
    });
  },

  // Mettre à jour le statut (Validé / Rejeté)
  updateStatus: async (donationId, newStatus) => {
    try {
      const docRef = doc(db, COLLECTION_NAME, donationId);
      await updateDoc(docRef, { status: newStatus });
    } catch (error) {
      console.error("Erreur mise à jour statut:", error);
      throw error;
    }
  }
};
