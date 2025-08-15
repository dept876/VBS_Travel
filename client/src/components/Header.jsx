import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UserMenu from "./UserMenu";

export default function Header({ onAuthClick }) {
  const { user, profile, logout } = useAuth();
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        <Link to="/" className="flex items-center space-x-2">
          <img src="/logo192.png" alt="VBS Travel" className="h-10 w-10 rounded" />
          <span className="text-xl font-bold text-orange-500">VBS Travel</span>
        </Link>

        <nav className="hidden md:flex space-x-6 font-medium">
          <Link to="/" className="hover:text-orange-500 transition">Trang chủ</Link>
          <Link to="/about" className="hover:text-orange-500 transition">Giới thiệu</Link>
          <Link to="/tours" className="hover:text-orange-500 transition">Tour du lịch</Link>
          <Link to="/services" className="hover:text-orange-500 transition">Dịch vụ</Link>
          {profile?.role === "admin" && (
            <Link to="/admin/tours" className="text-orange-500 font-semibold">Quản lý tour</Link>
          )}
        </nav>

        <div className="flex items-center space-x-4">
          {!user ? (
            <button onClick={onAuthClick} className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">
              Đăng nhập / Đăng ký
            </button>
          ) : (
            <UserMenu user={user} onLogout={logout} />
          )}
        </div>
      </div>
    </header>
  );
}
