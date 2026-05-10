import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Fonction pour inscrire un utilisateur et créer son profil Firestore
export const registerDonor = async (email, password, name, bloodType) => {
    try {
        // 1. Création dans Authentication
        const result = await auth().createUserWithEmailAndPassword(email, password);

        // 2. Création du document dans la collection "users"
        await firestore().collection('users').doc(result.user.uid).set({
            fullName: name,
            bloodType: bloodType,
            email: email,
            role: 'donor',
            createdAt: firestore.FieldValue.serverTimestamp(),
        });

        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};