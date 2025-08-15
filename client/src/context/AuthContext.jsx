import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Hàm tạo mã khách hàng: KH-ddMMyy-XXXX
function generateCustomerCode() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const MM = String(now.getMonth() + 1).padStart(2, "0");
  const yy = String(now.getFullYear()).slice(-2);
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KH-${dd}${MM}${yy}-${rand}`;
}

/**
 * Tạo payload hồ sơ mặc định để lưu Firestore
 */
function buildProfile({ uid, email, name = "", phone = "" }) {
  return {
    uid,
    customerCode: generateCustomerCode(),
    name,
    displayName: name,
    email,
    phone,
    role: "user", // phân quyền mặc định user
    avatarUrl: "",
    countryCode: "VN",
    preferences: { locale: "vi-VN", currency: "VND" },
    marketingOptIn: false,
    loyaltyPoints: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  };
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);   // thông tin cơ bản từ Firebase Auth
  const [profile, setProfile] = useState(null); // hồ sơ từ Firestore
  const [loading, setLoading] = useState(true);

  // Đồng bộ trạng thái đăng nhập từ Firebase Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (!fbUser) {
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        const ref = doc(db, "profiles", fbUser.uid);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          // Nếu chưa có hồ sơ → tạo mới
          await setDoc(ref, buildProfile({
            uid: fbUser.uid,
            email: fbUser.email || "",
            name: fbUser.displayName || "",
            phone: "",
          }), { merge: true });
        } else {
          // Nếu đã có → cập nhật mốc đăng nhập gần nhất
          await setDoc(ref, { lastLoginAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
        }

        const fresh = (await getDoc(ref)).data() || {};

        setUser({
          uid: fbUser.uid,
          email: fbUser.email || "",
          displayName: fbUser.displayName || fresh.name || "",
          phone: fresh.phone || "",
        });
        setProfile(fresh);
      } catch (e) {
        console.error("onAuthStateChanged error:", e);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Đăng ký
  const register = async ({ name, email, phone, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    if (name && cred?.user) {
      await updateProfile(cred.user, { displayName: name });
    }

    const ref = doc(db, "profiles", cred.user.uid);
    await setDoc(ref, buildProfile({
      uid: cred.user.uid,
      email: cred.user.email || email,
      name: name || "",
      phone: phone || "",
    }), { merge: true });

    return cred.user;
  };

  // Đăng nhập
  const login = async (email, password) => {
    const { user: fbUser } = await signInWithEmailAndPassword(auth, email, password);
    const ref = doc(db, "profiles", fbUser.uid);
    await setDoc(ref, { lastLoginAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
    return fbUser;
  };

  // Đăng xuất
  const logout = () => signOut(auth);

  const value = { user, profile, loading, register, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
