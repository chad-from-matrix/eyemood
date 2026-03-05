// ============================================================
// EYEMOOD — Firebase Configuration
// ============================================================
// 
// HOW TO SET UP:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project (or use an existing one)
// 3. In Project Settings > General, scroll to "Your apps"
// 4. Click the web icon (</>) to add a web app
// 5. Copy the firebaseConfig object values below
// 6. Enable Authentication:
//    - Go to Authentication > Sign-in method
//    - Enable "Email/Password"
//    - Enable "Google" (set a support email)
// 7. Enable Firestore Database:
//    - Go to Firestore Database > Create database
//    - Start in test mode (or set up rules later)
//
// Replace the placeholder values below with YOUR Firebase project credentials.
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyDMhRwN34d7_7FOGyMJgyQBKA04o_3qcrs",
    authDomain: "eyemood-68df2.firebaseapp.com",
    projectId: "eyemood-68df2",
    storageBucket: "eyemood-68df2.firebasestorage.app",
    messagingSenderId: "202037705075",
    appId: "1:202037705075:web:7d565be8713d21335aed06",
    measurementId: "G-CBNPVGE8E2",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
