import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBDC75TOQKYTHi6teQyiQkz0aZ2I4uRAQ8",
  authDomain: "final-term-project-c2393.firebaseapp.com",
  projectId: "final-term-project-c2393",
  storageBucket: "final-term-project-c2393.firebasestorage.app",
  messagingSenderId: "456847656150",
  appId: "1:456847656150:web:b320c128c29c00d53d7577",
  measurementId: "G-FQ1LLC07SZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
