// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA-FkuGKKND1jks7qc1xs59HJlZ9hn5QgA",
  authDomain: "score-a13af.firebaseapp.com",
  projectId: "score-a13af",
  storageBucket: "score-a13af.firebasestorage.app",
  messagingSenderId: "490841917604",
  appId: "1:490841917604:web:3743cb6f89b7f17154fe31",
  measurementId: "G-B00CPHJ9Y7"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Analytics only on client side
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { app, analytics };
