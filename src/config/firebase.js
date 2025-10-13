// Import Firebase v8 syntax for better Expo compatibility
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import "firebase/compat/functions";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBWvkgLdpitc5SwfGxl1tFGusyxVWAQApw",
  authDomain: "gradesmart-53aba.firebaseapp.com",
  projectId: "gradesmart-53aba",
  storageBucket: "gradesmart-53aba.firebasestorage.app",
  messagingSenderId: "1094306931651",
  appId: "1:1094306931651:web:5275587636c67fc9fed376",
};

// Initialize Firebase app (only if not already initialized)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const functions = firebase.functions();

export { auth, db, functions };
export default firebase;
