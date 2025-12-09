
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCRfTvCxGPfouZmnE1vy9p6iOglaSrnvcc",
    authDomain: "micatalogo-efad2.firebaseapp.com",
    projectId: "micatalogo-efad2",
    storageBucket: "micatalogo-efad2.firebasestorage.app",
    messagingSenderId: "614537552860",
    appId: "1:614537552860:web:371022267847f3cd3de519",
    measurementId: "G-SQZV85HWL2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

window.db = db; // Expose to global scope for store-firebase.js
