import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey:
    process.env.REACT_APP_FIREBASE_API_KEY ||
    "AIzaSyBd6j8zonpKUBbR-y7Rp56xNaXZeQvEt3A",
  authDomain:
    process.env.REACT_APP_FIREBASE_AUTH_DOMAIN ||
    "food-from-kitchen.firebaseapp.com",
  projectId:
    process.env.REACT_APP_FIREBASE_PROJECT_ID || "food-from-kitchen",
  storageBucket:
    process.env.REACT_APP_FIREBASE_STORAGE_BUCKET ||
    "food-from-kitchen.firebasestorage.app",
  messagingSenderId:
    process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "101216153241",
  appId:
    process.env.REACT_APP_FIREBASE_APP_ID ||
    "1:101216153241:web:ffb5b4cf7cf3fe5c7f5208",
  measurementId:
    process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-HYNJST7TKC",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const firestore = getFirestore(app);
const storage = getStorage(app, `gs://${firebaseConfig.storageBucket}`);

export { app, auth, firestore, storage };
