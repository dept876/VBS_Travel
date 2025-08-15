import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthForm({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // ✅ trạng thái loading

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true); // ✅ bắt đầu loading
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, phone, password });
      }
      onClose?.(); // đóng form nếu thành công
    } catch (err) {
      // Hiển thị thông báo lỗi từ Firebase
      let msg = err.message || "Lỗi đăng nhập/đăng ký";
      if (err.code === "auth/email-already-in-use") msg = "Email này đã được sử dụng.";
      if (err.code === "auth/invalid-email") msg = "Email không hợp lệ.";
      if (err.code === "auth/wrong-password") msg = "Sai mật khẩu.";
      if (err.code === "auth/user-not-found") msg = "Không tìm thấy tài khoản.";
      if (err.code === "auth/weak-password") msg = "Mật khẩu phải có ít nhất 6 ký tự.";
      setError(msg);
    } finally {
      setLoading(false); // ✅ kết thúc loading
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold mb-4">
          {mode === "login" ? "Đăng nhập" : "Đăng ký"}
        </h2>

        {error && <div className="bg-red-100 text-red-700 p-2 mb-3 rounded">{error}</div>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <input
                type="text"
                className="input"
                placeholder="Họ tên"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="tel"
                className="input"
                placeholder="Số điện thoại"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </>
          )}
          <input
            type="email"
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="input"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="btn-primary w-full flex items-center justify-center"
            type="submit"
            disabled={loading} // ✅ khóa nút khi đang loading
          >
            {loading ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin h-5 w-5 mr-2 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 000 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                  ></path>
                </svg>
                Đang xử lý...
              </span>
            ) : (
              mode === "login" ? "Đăng nhập" : "Đăng ký"
            )}
          </button>
        </form>

        <div className="text-sm mt-4 text-center">
          {mode === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <button
                className="text-orange-500 hover:underline"
                onClick={() => setMode("register")}
              >
                Đăng ký
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <button
                className="text-orange-500 hover:underline"
                onClick={() => setMode("login")}
              >
                Đăng nhập
              </button>
            </>
          )}
        </div>

        <button
          className="text-sm text-center block w-full mt-3 text-gray-500 hover:underline"
          onClick={onClose}
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
