// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
apiKey: "AIzaSyA47drOVG3Ra0Kcr5RzCUiI_tyJQQfbjyI",
  authDomain: "studentdinetwork.firebaseapp.com",
  projectId: "studentdinetwork",
  storageBucket: "studentdinetwork.firebasestorage.app",
  messagingSenderId: "159706261341",
  appId: "1:159706261341:web:e533805529feddf9152ab4",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);