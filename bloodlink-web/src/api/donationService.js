import { db } from "../firebaseConfig";
import { 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc,
  collectionGroup 
} from "firebase/firestore";

export const donationService = {
  // Écouter les dons en temps réel (Acceptations Mobiles)
  subscribeToDonations: (callback) => {
    // On écoute globalement toutes les "acceptances" créées sur mobile
    const q = query(collectionGroup(db, "acceptances"), orderBy("acceptedAt", "desc"));
    
    return onSnapshot(q, (snapshot) => {
      const donations = snapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          docPath: docSnap.ref.path, // TRÈS IMPORTANT : On stocke le chemin pour les mises à jour
          ...data,
          // Normalisation pour l'interface Web
          donor: data.donorName || data.donor || "Donneur Anonyme",
          date: data.acceptedAt?.toDate ? data.acceptedAt.toDate().toISOString().split('T')[0] : (data.date || ""),
          hospital: data.hospital || "Centre de Transfusion",
          phone: data.phone || "Non renseigné",
          city: data.city || "N/A",
          status: data.status || "En attente"
        };
      });
      callback(donations);
    });
  },

  // Mettre à jour le statut (Validé / Rejeté)
  updateStatus: async (docPath, newStatus) => {
    try {
      // On utilise le chemin complet pour cibler le bon document dans la sous-collection
      const docRef = doc(db, docPath);
      await updateDoc(docRef, { status: newStatus });
    } catch (error) {
      console.error("Erreur mise à jour statut:", error);
      throw error;
    }
  }
};
