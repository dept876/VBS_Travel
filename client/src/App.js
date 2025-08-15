import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthProvider from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AuthForm from "./components/AuthForm";
import ToursPage from "./pages/Tours";
import HomePage from "./pages/Home";
import AccountPage from "./pages/Account"; // ✅ Thêm import trang quản lý tài khoản

export default function App() {
  const [showAuth, setShowAuth] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Header onAuthClick={() => setShowAuth(true)} />
        <main className="min-h-[60vh] p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tours" element={<ToursPage />} />
            <Route path="/account" element={<AccountPage />} /> {/* ✅ Route mới */}
          </Routes>
        </main>
        {showAuth && <AuthForm onClose={() => setShowAuth(false)} />}
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
