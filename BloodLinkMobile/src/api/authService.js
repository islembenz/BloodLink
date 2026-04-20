import { auth, db } from './firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  serverTimestamp 
} from 'firebase/firestore';

// Fonction pour inscrire un utilisateur et créer son profil Firestore
export const registerDonor = async (email, password, name, bloodType) => {
    try {
        // 1. Création dans Authentication
        const result = await createUserWithEmailAndPassword(auth, email, password);

        // 2. Création du document dans la collection "users"
        await setDoc(doc(db, "users", result.user.uid), {
            fullName: name,
            bloodType: bloodType,
            email: email,
            role: 'donor',
            createdAt: serverTimestamp(),
        });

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