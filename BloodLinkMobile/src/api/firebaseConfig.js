import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDElAerawlpYHHzIgQXFMamt0ksNZU8igc",
  authDomain: "bloodlink-c96ea.firebaseapp.com",
  projectId: "bloodlink-c96ea",
  storageBucket: "bloodlink-c96ea.firebasestorage.app",
  messagingSenderId: "1016503186395",
  appId: "1:1016503186395:android:1a14f0500a54b9fd132dfe"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
