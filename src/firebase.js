import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBnMtOJ-5kQ9jUi7Z0OK85m8lgPOET577A",
  authDomain: "ashen-958fb.firebaseapp.com",
  projectId: "ashen-958fb",
  storageBucket: "ashen-958fb.firebasestorage.app",
  messagingSenderId: "171728833187",
  appId: "1:171728833187:web:429d1779a06ececc3acd16",
  measurementId: "G-BVRERHK0YH"
};const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);