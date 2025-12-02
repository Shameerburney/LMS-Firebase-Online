import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyA73KkBKMkEDRKu8BA3tGwYIhUNe_UEzuY",
    authDomain: "webapp-project-2025.firebaseapp.com",
    projectId: "webapp-project-2025",
    storageBucket: "webapp-project-2025.firebasestorage.app",
    messagingSenderId: "461935084702",
    appId: "1:461935084702:web:a8b0ffa8a53507e54ce78f",
    measurementId: "G-614QDSF98R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
