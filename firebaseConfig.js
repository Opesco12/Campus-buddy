// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBmM9vqKpM2xxkxDQH5i1U2B57Gc8e2aMc",
  authDomain: "campus-buddy-e24e4.firebaseapp.com",
  projectId: "campus-buddy-e24e4",
  storageBucket: "campus-buddy-e24e4.firebasestorage.app",
  messagingSenderId: "529807261004",
  appId: "1:529807261004:web:3209901122b89c8db963e9",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
