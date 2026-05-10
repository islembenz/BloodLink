import { db } from "../firebaseConfig";
import {
    onSnapshot, query, updateDoc, doc,
    collectionGroup, increment, getDoc, collection, getDocs
} from "firebase/firestore";

// Cache pour les requêtes de sang afin d'éviter des appels répétitifs
const requestsCache = new Map();

export const donationService = {
    subscribeToDonations: (callback) => {
        const q = query(collectionGroup(db, "acceptances"));
        
        return onSnapshot(q, async (snapshot) => {
            // Optimisation : On récupère tous les IDs de requêtes uniques
            const uniqueRequestIds = [...new Set(snapshot.docs.map(d => d.ref.path.split('/')[1]))];
            
            // On pré-charge les infos des requêtes manquantes dans le cache
            await Promise.all(uniqueRequestIds.map(async (rid) => {
                if (!requestsCache.has(rid)) {
                    try {
                        const snap = await getDoc(doc(db, 'bloodRequests', rid));
                        if (snap.exists()) {
                            requestsCache.set(rid, snap.data());
                        } else {
                            requestsCache.set(rid, null);
                        }
                    } catch (e) {
                        console.error(`Cache error for ${rid}:`, e);
                    }
                }
            }));

            const donations = snapshot.docs.map((docSnap) => {
                const data = docSnap.data();
                const pathParts = docSnap.ref.path.split('/');
                const requestId = pathParts[1];
                const reqData = requestsCache.get(requestId) || {};

                const rawDate = data.acceptedAt || data.createdAt || data.date || data.timestamp || data.acceptanceDate;
                let formattedDate = "N/A";
                let formattedTime = "N/A";
                
                if (rawDate && rawDate.seconds) {
                    const d = new Date(rawDate.seconds * 1000);
                    formattedDate = d.toLocaleDateString('fr-FR');
                    formattedTime = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
                } else if (typeof rawDate === 'string') {
                    formattedDate = rawDate;
                }

                return {
                    id: docSnap.id,
                    requestId: requestId,
                    docPath: docSnap.ref.path,
                    // Infos de la requête parente
                    hospital: reqData.hospital || "N/A",
                    city: reqData.city || "N/A",
                    urgency: reqData.urgency || "Normal",
                    requestTitle: reqData.title || "Donation",
                    patientName: data.patientName || reqData.patientName || "Non spécifié",
                    // Infos du don
                    donorId: data.donorId || null,
                    donor: data.fullName || data.donorName || data.donor || "Donneur Anonyme",
                    bloodType: data.bloodType || "N/A",
                    status: data.status || "En attente",
                    date: formattedDate,
                    time: data.time || formattedTime,
                    rawDate: rawDate,
                    notes: data.notes || data.note || reqData.notes || "",
                    email: data.email || ""
                };
            });

            // Tri par date décroissante pour que le callback reçoive une liste propre
            donations.sort((a, b) => {
                const da = a.rawDate?.seconds || 0;
                const db = b.rawDate?.seconds || 0;
                return db - da;
            });

            callback(donations);
        });
    },

    validateWithQR: async (docPath, donorId) => {
        try {
            // 1. Marquer le don comme validé
            await updateDoc(doc(db, docPath), { 
                status: "Validé",
                validatedAt: new Date(),
                updatedAt: new Date()
            });

            // 2. Marquer la demande parente comme terminée
            // docPath ressemble à "bloodRequests/ID_DEMANDE/acceptances/ID_DONNEUR"
            const pathParts = docPath.split('/');
            if (pathParts.length >= 2) {
                const requestId = pathParts[1];
                const requestRef = doc(db, "bloodRequests", requestId);
                await updateDoc(requestRef, { status: "COMPLETED" });
                console.log("Demande marquée comme terminée:", requestId);
            }

            // 3. Ajouter +1 au score dans la collection "users"
            if (donorId) {
                const userRef = doc(db, "users", donorId);
                await updateDoc(userRef, { 
                    score: increment(1),
                    lastDonationDate: new Date()
                });
            }
        } catch (e) {
            console.error("Erreur lors de la validation:", e);
            throw e;
        }
    },

    rejectDonation: async (docPath) => {
        try {
            await updateDoc(doc(db, docPath), { 
                status: "REJECTED",
                rejectedAt: new Date(),
                updatedAt: new Date()
            });
        } catch (e) {
            console.error("Error rejecting donation:", e);
            throw e;
        }
    }
};