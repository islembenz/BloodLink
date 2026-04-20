import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // On importe Firestore (la BDD)

const firebaseConfig = {
    apiKey: "AIzaSyCyBpQbA9bqPEthDpl-_lxT4mnoVzF5_R8",
    authDomain: "bloodlink-c96ea.firebaseapp.com",
    projectId: "bloodlink-c96ea",
    storageBucket: "bloodlink-c96ea.firebasestorage.app",
    messagingSenderId: "1016503186395",
    appId: "1:1016503186395:web:5c2e254884fbde3e132dfe",
    measurementId: "G-DVHEEEVKZ5"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Initialiser et exporter la base de données (Firestore)
export const db = getFirestore(app);