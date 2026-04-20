import { db } from "../firebaseConfig";
import { 
  collection, 
  onSnapshot, 
  query 
} from "firebase/firestore";

const COLLECTION_NAME = "users";

export const userService = {
  // Écouter les utilisateurs (donneurs) en temps réel
  subscribeToUsers: (callback) => {
    // Note: On n'utilise pas orderBy ici car le champ createdAt n'est peut-être pas présent sur tous les users android au début
    const q = query(collection(db, COLLECTION_NAME));
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(users);
    });
  }
};
