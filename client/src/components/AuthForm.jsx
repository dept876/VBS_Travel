import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext"; // Import AuthContext
import "../styles/AuthForm.css"; // <-- Thêm dòng này để load CSS cho component

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Form data riêng cho đăng nhập và đăng ký
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // Sử dụng AuthContext
  const { login, register, logout, user } = useAuth();

  // Nếu user đã đăng nhập → chuyển thẳng về trang chủ (không hiển thị thông báo)
  useEffect(() => {
    if (user) {
      // Thay đổi đường dẫn trang chủ nếu cần (ví dụ '/home' hoặc '/')
      window.location.replace("/");
    }
  }, [user]);

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Validation
      if (!loginData.email || !loginData.password) {
        throw new Error("Vui lòng điền đầy đủ thông tin đăng nhập");
      }

      // Gọi function login từ AuthContext
      await login(loginData.email, loginData.password);
      
      setSuccess("Đăng nhập thành công! Chào mừng bạn trở lại.");
      setLoginData({ email: "", password: "" });
      
    } catch (error) {
      console.error("Login error:", error);
      
      // Xử lý lỗi Firebase
      let errorMessage = "Có lỗi xảy ra khi đăng nhập.";
      
      if (error.code === "auth/user-not-found") {
        errorMessage = "Tài khoản không tồn tại. Vui lòng kiểm tra lại email.";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Mật khẩu không đúng. Vui lòng thử lại.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Email không hợp lệ.";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Quá nhiều lần thử. Vui lòng thử lại sau.";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "Tài khoản đã bị vô hiệu hóa.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Validation đăng ký
      if (!registerData.name || !registerData.email || !registerData.password) {
        throw new Error("Vui lòng điền đầy đủ thông tin bắt buộc");
      }

      if (registerData.password.length < 6) {
        throw new Error("Mật khẩu phải có ít nhất 6 ký tự");
      }

      if (registerData.password !== registerData.confirmPassword) {
        throw new Error("Mật khẩu xác nhận không khớp");
      }

      // Validation email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(registerData.email)) {
        throw new Error("Email không hợp lệ");
      }

      // Validation phone (nếu có)
      if (registerData.phone && registerData.phone.length < 10) {
        throw new Error("Số điện thoại không hợp lệ");
      }

      // Gọi function register từ AuthContext
      await register({
        name: registerData.name,
        email: registerData.email,
        phone: registerData.phone,
        password: registerData.password,
      });
      
      setSuccess("Đăng ký thành công! Chào mừng bạn đến với VBS Travel!");
      setRegisterData({ 
        name: "", 
        email: "", 
        phone: "", 
        password: "", 
        confirmPassword: "" 
      });
      
    } catch (error) {
      console.error("Register error:", error);
      
      // Xử lý lỗi Firebase
      let errorMessage = "Có lỗi xảy ra khi đăng ký.";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Email đã được sử dụng. Vui lòng sử dụng email khác.";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Mật khẩu quá yếu. Vui lòng chọn mật khẩu mạnh hơn.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Email không hợp lệ.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Mở form đăng ký (chuyển sang chế độ register)
  const openRegister = () => {
    setIsLogin(false);
    setLoginData({ email: "", password: "" });
    setRegisterData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    setError("");
    setSuccess("");
  };

  // Mở form đăng nhập (chuyển sang chế độ login)
  const openLogin = () => {
    setIsLogin(true);
    setLoginData({ email: "", password: "" });
    setRegisterData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    setError("");
    setSuccess("");
  };

  const handleLogout = async () => {
    try {
      await logout();
      setSuccess("");
      setError("");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="auth-overlay">
      <div className={`auth-container ${!isLogin ? "register-mode" : ""}`}>
        {/* Forms Container */}
        <div className="forms-container">
          {/* Login Form */}
          <form className="sign-in-form" onSubmit={handleLoginSubmit}>
            <h2 className="title">Đăng Nhập</h2>
            
            {/* Success Message */}
            {success && (
              <div style={{
                background: "#d4edda",
                color: "#155724",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px",
                fontSize: "0.9rem",
                textAlign: "center",
                border: "1px solid #c3e6cb"
              }}>
                ✅ {success}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div style={{
                background: "#f8d7da",
                color: "#721c24",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px",
                fontSize: "0.9rem",
                textAlign: "center",
                border: "1px solid #f5c6cb"
              }}>
                ❌ {error}
              </div>
            )}

            {/* Email hoặc Username */}
            <div className="input-field">
              <input
                type="email"
                name="email"
                value={loginData.email}
                onChange={handleLoginChange}
                placeholder="Email"
                required
              />
              <span className="input-icon">📧</span>
            </div>
            
            {/* Mật khẩu */}
            <div className="input-field">
              <input
                type="password"
                name="password"
                value={loginData.password}
                onChange={handleLoginChange}
                placeholder="Mật khẩu"
                required
                minLength="6"
              />
              <span className="input-icon">🔒</span>
            </div>
            
            <div className="forgot-password">
              <button
                type="button"
                onClick={() => alert("Chức năng quên mật khẩu sẽ được cập nhật!")}
                className="link-button"
              >
                Quên mật khẩu?
              </button>
            </div>
            
            <button type="submit" disabled={loading} className="btn solid">
              {loading ? "Đang xử lý..." : "Đăng Nhập"}
            </button>
          </form>

          {/* Register Form */}
          <form className="sign-up-form" onSubmit={handleRegisterSubmit}>
            <h2 className="title">Đăng Ký</h2>
            
            {/* Success Message */}
            {success && (
              <div style={{
                background: "#d4edda",
                color: "#155724",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px",
                fontSize: "0.9rem",
                textAlign: "center",
                border: "1px solid #c3e6cb"
              }}>
                ✅ {success}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div style={{
                background: "#f8d7da",
                color: "#721c24",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px",
                fontSize: "0.9rem",
                textAlign: "center",
                border: "1px solid #f5c6cb"
              }}>
                ❌ {error}
              </div>
            )}

            {/* Họ tên */}
            <div className="input-field">
              <input
                type="text"
                name="name"
                value={registerData.name}
                onChange={handleRegisterChange}
                placeholder="Họ và tên *"
                required
              />
              <span className="input-icon">👤</span>
            </div>
            
            {/* Email */}
            <div className="input-field">
              <input
                type="email"
                name="email"
                value={registerData.email}
                onChange={handleRegisterChange}
                placeholder="Email *"
                required
              />
              <span className="input-icon">📧</span>
            </div>
            
            {/* Số điện thoại */}
            <div className="input-field">
              <input
                type="tel"
                name="phone"
                value={registerData.phone}
                onChange={handleRegisterChange}
                placeholder="Số điện thoại (tùy chọn)"
              />
              <span className="input-icon">📱</span>
            </div>
            
            {/* Mật khẩu */}
            <div className="input-field">
              <input
                type="password"
                name="password"
                value={registerData.password}
                onChange={handleRegisterChange}
                placeholder="Mật khẩu (tối thiểu 6 ký tự) *"
                required
                minLength="6"
              />
              <span className="input-icon">🔒</span>
            </div>

            {/* Xác nhận mật khẩu */}
            <div className="input-field">
              <input
                type="password"
                name="confirmPassword"
                value={registerData.confirmPassword}
                onChange={handleRegisterChange}
                placeholder="Xác nhận mật khẩu *"
                required
                minLength="6"
              />
              <span className="input-icon">🔐</span>
            </div>
            
            <button type="submit" disabled={loading} className="btn solid">
              {loading ? "Đang xử lý..." : "Đăng Ký"}
            </button>
          </form>
        </div>

        {/* Welcome Panels */}
        <div className="panels-container">
          {/* Khi đang ở chế độ register-mode, left-panel sẽ slide vào và chứa nút 'Đăng nhập' */}
          <div className="panel left-panel">
            <div className="content">
              <h3>Chào mừng trở lại!</h3>
              <p>Hãy đăng nhập để tiếp tục hành trình khám phá thế giới tuyệt vời cùng VBS Travel.</p>
              <button className="btn transparent" onClick={openLogin}>
                Đăng Nhập
              </button>
            </div>
          </div>
+
          {/* Khi đang ở chế độ login, right-panel sẽ hiển thị và chứa nút 'Đăng ký' */}
          <div className="panel right-panel">
            <div className="content">
              <h3>Chưa có tài khoản?</h3>
              <p>Đăng ký ngay để trải nghiệm VBS Travel cùng các ưu đãi độc quyền và dịch vụ tốt nhất.</p>
              <button className="btn transparent" onClick={openRegister}>
                Đăng Ký Ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;