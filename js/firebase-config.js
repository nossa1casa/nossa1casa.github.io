import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBSUqkF52fNGNyt_T0ArGtXRhexWUs3Ty8",
  authDomain: "nossacasa-331c1.firebaseapp.com",
  projectId: "nossacasa-331c1",
  storageBucket: "nossacasa-331c1.firebasestorage.app",
  messagingSenderId: "845737954221",
  appId: "1:845737954221:web:8bd31be11c4d6e76816f24"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
