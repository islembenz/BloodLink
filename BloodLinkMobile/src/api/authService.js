import { auth, db } from './firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  serverTimestamp 
} from 'firebase/firestore';

// Fonction pour inscrire un utilisateur et créer son profil Firestore
export const registerDonor = async (email, password, name, bloodType, phone, isEligible = true) => {
    try {
        // 1. Création dans Authentication
        const result = await createUserWithEmailAndPassword(auth, email, password);

        const userData = {
            fullName: name,
            phone: phone,
            bloodType: bloodType,
            email: email,
            role: 'donor',
            createdAt: serverTimestamp(),
            eligible: isEligible
        };

        // Si non éligible, on simule un "dernier don" aujourd'hui pour forcer la période de repos (3 mois par défaut)
        if (!isEligible) {
            userData.lastDonationDate = new Date();
        }

        // 2. Création du document dans la collection "users"
        await setDoc(doc(db, "users", result.user.uid), userData);

        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Fonction pour se connecter
export const loginUser = async (email, password) => {
    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: result.user };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Fonction pour se déconnecter
export const logoutUser = async () => {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Fonction pour réinitialiser le mot de passe
export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// Fonction pour changer le mot de passe avec re-authentification
export const changePassword = async (oldPassword, newPassword) => {
    const user = auth.currentUser;
    if (!user) return { success: false, error: "Utilisateur non connecté" };

    try {
        // Re-authentification nécessaire pour changer le mot de passe
        const credential = EmailAuthProvider.credential(user.email, oldPassword);
        await reauthenticateWithCredential(user, credential);
        
        // Mise à jour du mot de passe
        await updatePassword(user, newPassword);
        return { success: true };
    } catch (error) {
        console.error("Error changing password:", error);
        let message = "Erreur lors du changement de mot de passe.";
        if (error.code === 'auth/wrong-password') {
            message = "L'ancien mot de passe est incorrect.";
        } else if (error.code === 'auth/weak-password') {
            message = "Le nouveau mot de passe est trop faible (6 caractères minimum).";
        }
        return { success: false, error: message };
    }
};