// client/src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDRWRrkZfO9WWAAM-YsAduh_EqI4GUKtlc",
  authDomain: "vbstravel-1ea82.firebaseapp.com",
  projectId: "vbstravel-1ea82",
  storageBucket: "vbstravel-1ea82.firebasestorage.app",
  messagingSenderId: "856408195243",
  appId: "1:856408195243:web:10a837b9d9fdf89666111ee",
  // measurementId: "G-MVG9MEV9LS" // không dùng analytics thì có thể bỏ
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

// Debug tạm thời: xem có nạp đúng key không
console.log("Firebase projectId:", app.options.projectId);
console.log("Firebase apiKey:", app.options.apiKey);
