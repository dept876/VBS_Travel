// AuthContext.jsx - Quản lý trạng thái xác thực và hồ sơ người dùng cho toàn bộ ứng dụng React.
// Sử dụng Firebase Auth và Firestore để đồng bộ thông tin đăng nhập, đăng ký, hồ sơ người dùng.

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

// Tạo context xác thực
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// =====================
// Hàm tiện ích
// =====================

// Hàm tạo mã khách hàng: KH-ddMMyy-XXXX
function generateCustomerCode() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const MM = String(now.getMonth() + 1).padStart(2, "0");
  const yy = String(now.getFullYear()).slice(-2);
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KH-${dd}${MM}${yy}-${rand}`;
}

// Tạo payload mặc định cho hồ sơ người dùng
function buildProfile({ uid, email, name = "", phone = "" }) {
  return {
    uid,
    customerCode: generateCustomerCode(),
    name,
    displayName: name,
    email,
    phone,
    role: "user",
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

// =====================
// Provider xác thực
// =====================

export default function AuthProvider({ children }) {
  // State lưu thông tin người dùng và hồ sơ
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false); // loading riêng cho profile

  // ---------------------
  // Đồng bộ trạng thái đăng nhập với Firebase
  // ---------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (!fbUser) {
          setUser(null);
          setProfile(null);
          setLoading(false);
          setLoadingProfile(false);
          return;
        }

        // Cập nhật user ngay khi đăng nhập
        setUser({
          uid: fbUser.uid,
          email: fbUser.email || "",
          displayName: fbUser.displayName || "",
        });

        // Bắt đầu tải profile
        setLoadingProfile(true);

        const ref = doc(db, "profiles", fbUser.uid);
        let snap = await getDoc(ref);

        // Nếu chưa có profile thì tạo mới
        if (!snap.exists()) {
          console.log("Creating new profile for user:", fbUser.uid);
          await setDoc(ref, buildProfile({
            uid: fbUser.uid,
            email: fbUser.email || "",
            name: fbUser.displayName || "",
            phone: "",
          }), { merge: true });
          
          // Lấy lại profile vừa tạo
          snap = await getDoc(ref);
        } else {
          // Cập nhật thời gian đăng nhập cuối
          await setDoc(ref, { 
            lastLoginAt: serverTimestamp(), 
            updatedAt: serverTimestamp() 
          }, { merge: true });
        }

        const profileData = snap.data() || {};
        console.log("Profile data loaded:", profileData);

        // Cập nhật user với thông tin profile
        setUser(prev => ({
          ...prev,
          displayName: prev.displayName || profileData.name || prev.email,
          phone: profileData.phone || "",
        }));

        setProfile(profileData);

      } catch (e) {
        console.error("onAuthStateChanged error:", e);
        setProfile(null);
      } finally {
        setLoading(false);
        setLoadingProfile(false);
      }
    });

    return () => unsub();
  }, []);

  // ---------------------
  // Hàm làm mới profile từ Firestore
  // ---------------------
  const refreshProfile = async () => {
    if (!user?.uid) return;
    
    try {
      setLoadingProfile(true);
      const ref = doc(db, "profiles", user.uid);
      const snap = await getDoc(ref);
      
      if (snap.exists()) {
        const profileData = snap.data();
        console.log("Profile refreshed:", profileData);
        setProfile(profileData);
      }
    } catch (error) {
      console.error("Error refreshing profile:", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  // ---------------------
  // Đăng ký tài khoản mới
  // ---------------------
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

  // ---------------------
  // Đăng nhập
  // ---------------------
  const login = async (email, password) => {
    const { user: fbUser } = await signInWithEmailAndPassword(auth, email, password);
    const ref = doc(db, "profiles", fbUser.uid);
    await setDoc(ref, { 
      lastLoginAt: serverTimestamp(), 
      updatedAt: serverTimestamp() 
    }, { merge: true });
    return fbUser;
  };

  // ---------------------
  // Đăng xuất
  // ---------------------
  const logout = () => signOut(auth);

  // ---------------------
  // Giá trị cung cấp cho context
  // ---------------------
  const value = {
    user,
    setUser,
    profile,
    setProfile,
    loading,
    loadingProfile, // loading riêng cho profile
    refreshProfile, // hàm làm mới profile
    register,
    login,
    logout,
  };

  // ---------------------
  // Trả về Provider
  // ---------------------
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}