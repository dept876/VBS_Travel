import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import toast, { Toaster } from "react-hot-toast";
import ClipLoader from "react-spinners/ClipLoader";
import "../styles/Account.css";

export default function Account() {
  const { user, profile, setUser, setProfile } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    province: "",
    provinceId: "",
    district: "",
    districtId: "",
    ward: "",
    wardId: "",
    street: "",
    addressDetail: "",
  });

  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    oldPass: "",
    newPass: "",
    confirmPass: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);

  // Kiểm tra độ mạnh của mật khẩu
  const checkPasswordStrength = (password) => {
    if (!password) return "";
    
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLengthValid = password.length >= 8;

    const score = [hasLower, hasUpper, hasNumber, hasSpecial, isLengthValid].filter(Boolean).length;

    if (score < 3) return "Yếu";
    if (score < 4) return "Trung bình";
    if (score < 5) return "Mạnh";
    return "Rất mạnh";
  };

  // Kiểm tra tính hợp lệ của mật khẩu
  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) errors.push("Mật khẩu phải có ít nhất 8 ký tự");
    if (!/[a-z]/.test(password)) errors.push("Phải chứa ít nhất 1 chữ thường");
    if (!/[A-Z]/.test(password)) errors.push("Phải chứa ít nhất 1 chữ hoa");
    if (!/\d/.test(password)) errors.push("Phải chứa ít nhất 1 số");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("Phải chứa ít nhất 1 ký tự đặc biệt");
    return errors;
  };

  // Cập nhật addressDetail khi các trường thay đổi
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      addressDetail: `${prev.street || ""}, ${prev.ward || ""}, ${prev.district || ""}, ${prev.province || ""}`,
    }));
  }, [form.street, form.ward, form.district, form.province]);

  // Theo dõi thay đổi mật khẩu mới
  useEffect(() => {
    if (passwordForm.newPass) {
      setPasswordStrength(checkPasswordStrength(passwordForm.newPass));
      setShowPasswordRequirements(true);
    } else {
      setPasswordStrength("");
      setShowPasswordRequirements(false);
    }
  }, [passwordForm.newPass]);

  // Load dữ liệu ban đầu
  useEffect(() => {
    fetch("https://esgoo.net/api-tinhthanh/1/0.htm")
      .then((res) => res.json())
      .then((provincesData) => {
        setProvinces(provincesData.data || []);

        if (profile) {
          setForm((prev) => ({
            ...prev,
            name: profile.name || "",
            phone: profile.phone || "",
            province: profile.province || "",
            provinceId: profile.provinceId || "",
            district: profile.district || "",
            districtId: profile.districtId || "",
            ward: profile.ward || "",
            wardId: profile.wardId || "",
            street: profile.street || "",
            addressDetail: profile.addressDetail || "",
          }));

          if (profile.provinceId) {
            fetch(`https://esgoo.net/api-tinhthanh/2/${profile.provinceId}.htm`)
              .then((res) => res.json())
              .then((data) => setDistricts(data.data || []));
          }
          if (profile.districtId) {
            fetch(`https://esgoo.net/api-tinhthanh/3/${profile.districtId}.htm`)
              .then((res) => res.json())
              .then((data) => setWards(data.data || []));
          }
        }
      })
      .catch(() => toast.error("Không tải được dữ liệu"))
      .finally(() => setPageLoading(false));
  }, [profile]);

  const handleProvinceChange = (e) => {
    const [name, id] = e.target.value.split("|");
    setForm((prev) => ({
      ...prev,
      province: name,
      provinceId: id,
      district: "",
      ward: "",
    }));
    fetch(`https://esgoo.net/api-tinhthanh/2/${id}.htm`)
      .then((res) => res.json())
      .then((data) => setDistricts(data.data || []));
    setWards([]);
  };

  const handleDistrictChange = (e) => {
    const [name, id] = e.target.value.split("|");
    setForm((prev) => ({ ...prev, district: name, districtId: id, ward: "" }));
    fetch(`https://esgoo.net/api-tinhthanh/3/${id}.htm`)
      .then((res) => res.json())
      .then((data) => setWards(data.data || []));
  };

  const handleWardChange = (e) => {
    const [name, id] = e.target.value.split("|");
    setForm((prev) => ({ ...prev, ward: name, wardId: id }));
  };

  const handleSave = async () => {
    if (!user?.uid) {
      toast.error("Bạn chưa đăng nhập!");
      return;
    }

    setLoading(true);
    try {
      const fullAddress = `${form.street || ""}, ${form.ward || ""}, ${form.district || ""}, ${form.province || ""}`;
      const ref = doc(db, "profiles", user.uid);

      // Lưu thông tin vào Firestore
      await setDoc(
        ref,
        {
          ...form,
          addressDetail: fullAddress,
          email: user.email,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Cập nhật displayName trong Firebase Auth
      await updateProfile(auth.currentUser, { displayName: form.name });

      // Cập nhật profile trong AuthContext
      setProfile((prev) => ({ ...prev, ...form, addressDetail: fullAddress }));
      setUser((prev) => ({ ...prev, displayName: form.name }));

      toast.success("Cập nhật thông tin thành công!");
    } catch (error) {
      console.error("🔥 Lỗi khi lưu thông tin:", error.code, error.message, error);
      toast.error(`Lỗi khi cập nhật thông tin: ${error.code || ""} ${error.message || ""}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    // Kiểm tra thông tin đầu vào
    if (!passwordForm.oldPass) {
      setErrorMessage("Vui lòng nhập mật khẩu hiện tại để xác nhận");
      return;
    }

    if (!passwordForm.newPass) {
      setErrorMessage("Vui lòng nhập mật khẩu mới");
      return;
    }

    if (!passwordForm.confirmPass) {
      setErrorMessage("Vui lòng nhập lại mật khẩu mới để xác nhận");
      return;
    }

    // Kiểm tra mật khẩu mới và xác nhận có khớp không
    if (passwordForm.newPass !== passwordForm.confirmPass) {
      setErrorMessage("Mật khẩu xác nhận không khớp");
      return;
    }

    // Kiểm tra mật khẩu mới không được trùng với mật khẩu cũ
    if (passwordForm.oldPass === passwordForm.newPass) {
      setErrorMessage("Mật khẩu mới không được trùng với mật khẩu hiện tại");
      return;
    }

    // Kiểm tra độ mạnh của mật khẩu
    const passwordErrors = validatePassword(passwordForm.newPass);
    if (passwordErrors.length > 0) {
      setErrorMessage("Mật khẩu không đủ mạnh:\n• " + passwordErrors.join("\n• "));
      return;
    }

    setPasswordLoading(true);
    
    try {
      const currentUser = auth.currentUser;
      if (!currentUser?.email) {
        setErrorMessage("Không tìm thấy thông tin tài khoản!");
        return;
      }

      // Hiển thị thông báo đang xử lý
      toast.loading("Đang xác thực mật khẩu hiện tại...", { id: "password-change" });

      // Xác thực mật khẩu hiện tại
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        passwordForm.oldPass
      );
      
      await reauthenticateWithCredential(currentUser, credential);
      
      // Cập nhật thông báo
      toast.loading("Đang cập nhật mật khẩu mới...", { id: "password-change" });
      
      // Cập nhật mật khẩu mới
      await updatePassword(currentUser, passwordForm.newPass);

      // Thành công
      toast.success("Đổi mật khẩu thành công! Tất cả các phiên đăng nhập khác sẽ bị đăng xuất.", { 
        id: "password-change",
        duration: 5000 
      });
      
      // Reset form
      setPasswordForm({ oldPass: "", newPass: "", confirmPass: "" });
      setErrorMessage("");
      setPasswordStrength("");
      setShowPasswordRequirements(false);

      // Thông báo bảo mật
      toast("Nếu bạn không thực hiện thao tác này, vui lòng liên hệ bộ phận hỗ trợ", {
        icon: "⚠️",
        duration: 6000
      });

    } catch (error) {
      toast.dismiss("password-change");
      
      // Xử lý lỗi cụ thể từ Firebase
      switch (error.code) {
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setErrorMessage("Mật khẩu hiện tại không đúng");
          break;
        case "auth/too-many-requests":
          setErrorMessage("Tài khoản tạm thời bị khóa do nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau");
          break;
        case "auth/weak-password":
          setErrorMessage("Mật khẩu quá yếu, vui lòng chọn mật khẩu mạnh hơn");
          break;
        case "auth/requires-recent-login":
          setErrorMessage("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
          break;
        case "auth/network-request-failed":
          setErrorMessage("Kết nối mạng không ổn định, vui lòng kiểm tra và thử lại");
          break;
        default:
          setErrorMessage("Có lỗi xảy ra, vui lòng thử lại sau: " + (error.message || "Lỗi không xác định"));
          break;
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  // Component hiển thị yêu cầu mật khẩu
  const PasswordRequirements = ({ password }) => {
    const requirements = [
      { text: "Ít nhất 8 ký tự", valid: password.length >= 8 },
      { text: "Chứa chữ thường (a-z)", valid: /[a-z]/.test(password) },
      { text: "Chứa chữ hoa (A-Z)", valid: /[A-Z]/.test(password) },
      { text: "Chứa số (0-9)", valid: /\d/.test(password) },
      { text: "Chứa ký tự đặc biệt (!@#$%^&*)", valid: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
    ];

    return (
      <div className="mt-2 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm font-medium mb-2">Yêu cầu mật khẩu:</p>
        <ul className="space-y-1">
          {requirements.map((req, index) => (
            <li key={index} className={`text-xs flex items-center ${req.valid ? 'text-green-600' : 'text-red-600'}`}>
              <span className="mr-2">{req.valid ? '✓' : '✗'}</span>
              {req.text}
            </li>
          ))}
        </ul>
        {passwordStrength && (
          <p className="mt-2 text-sm">
            <span className="font-medium">Độ mạnh: </span>
            <span className={`font-semibold ${
              passwordStrength === 'Yếu' ? 'text-red-500' :
              passwordStrength === 'Trung bình' ? 'text-yellow-500' :
              passwordStrength === 'Mạnh' ? 'text-blue-500' : 'text-green-500'
            }`}>
              {passwordStrength}
            </span>
          </p>
        )}
      </div>
    );
  };

  if (pageLoading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center z-50">
        {/* Loading Animation Container */}
        <div className="relative">
          {/* Main Loading Circle */}
          <div className="w-20 h-20 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
          
          {/* Secondary Ring */}
          <div className="absolute top-1 left-1 w-18 h-18 border-2 border-blue-200 border-b-blue-400 rounded-full animate-ping"></div>
          
          {/* Center Dot */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gradient-to-r from-orange-500 to-blue-500 rounded-full animate-pulse"></div>
          
          {/* Loading Text */}
          <div className="absolute top-24 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
            <p className="text-gray-600 font-medium animate-pulse">Đang tải trang...</p>
          </div>
          
          {/* Floating Particles */}
          <div className="absolute -top-8 -left-8">
            <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce delay-100"></div>
          </div>
          <div className="absolute -top-4 -right-6">
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-300"></div>
          </div>
          <div className="absolute -bottom-6 -left-4">
            <div className="w-1 h-1 bg-orange-300 rounded-full animate-bounce delay-500"></div>
          </div>
          <div className="absolute -bottom-8 -right-8">
            <div className="w-2 h-2 bg-blue-300 rounded-full animate-bounce delay-700"></div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-orange-200 to-blue-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-r from-blue-200 to-orange-200 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/4 right-10 w-20 h-20 bg-gradient-to-r from-orange-300 to-blue-300 rounded-full blur-2xl opacity-25 animate-pulse delay-500"></div>
        
        {/* Progress Bar */}
        <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 w-64">
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-500 to-blue-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-xs text-gray-500 text-center mt-2 animate-pulse">Đang chuẩn bị dữ liệu tài khoản...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="account-container max-w-3xl mx-auto space-y-8">
      <Toaster position="top-right" />
      <h1>Quản lý tài khoản</h1>

      {/* Thông tin cá nhân */}
      <div className="account-card space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Thông tin cá nhân</h2>

        <div>
          <label>Họ tên</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div>
          <label>Email</label>
          <input type="email" value={user?.email || ""} readOnly />
        </div>

        <div>
          <label>Số điện thoại</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div>
          <label>Số nhà / Đường</label>
          <input
            type="text"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label>Tỉnh / Thành phố</label>
            <select
              value={`${form.province}|${form.provinceId}`}
              onChange={handleProvinceChange}
            >
              <option value="">-- Chọn tỉnh --</option>
              {provinces.map((p) => (
                <option key={p.id} value={`${p.full_name}|${p.id}`}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Quận / Huyện</label>
            <select
              value={`${form.district}|${form.districtId}`}
              onChange={handleDistrictChange}
            >
              <option value="">-- Chọn quận/huyện --</option>
              {districts.map((d) => (
                <option key={d.id} value={`${d.full_name}|${d.id}`}>
                  {d.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Phường / Xã</label>
            <select
              value={`${form.ward}|${form.wardId}`}
              onChange={handleWardChange}
            >
              <option value="">-- Chọn phường/xã --</option>
              {wards.map((w) => (
                <option key={w.id} value={`${w.full_name}|${w.id}`}>
                  {w.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label>Địa chỉ cụ thể</label>
          <input type="text" value={form.addressDetail} readOnly />
        </div>

        <button 
          onClick={handleSave} 
          disabled={loading}
          className="bg-gradient-to-r from-orange-500 to-blue-600 hover:from-orange-600 hover:to-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:transform-none disabled:hover:shadow-none"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <ClipLoader size={20} color="#fff" className="mr-2" />
              Đang cập nhật...
            </div>
          ) : (
            "Cập nhật thông tin"
          )}
        </button>
      </div>

      {/* Đổi mật khẩu */}
      <div className="account-card space-y-4 animate-slideUp delay-100 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 bg-white/80 backdrop-blur-sm">
        <h2 className="text-lg font-semibold border-b pb-2 text-gray-700 flex items-center">
          <span className="w-2 h-2 bg-gradient-to-r from-blue-500 to-orange-500 rounded-full mr-3"></span>
          Đổi mật khẩu
        </h2>

        <div>
          <label>Mật khẩu hiện tại *</label>
          <input
            type="password"
            placeholder="Nhập mật khẩu hiện tại để xác nhận"
            value={passwordForm.oldPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, oldPass: e.target.value })
            }
          />
        </div>

        <div>
          <label>Mật khẩu mới *</label>
          <input
            type="password"
            placeholder="Nhập mật khẩu mới"
            value={passwordForm.newPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, newPass: e.target.value })
            }
          />
          {showPasswordRequirements && (
            <PasswordRequirements password={passwordForm.newPass} />
          )}
        </div>

        <div>
          <label>Nhập lại mật khẩu mới *</label>
          <input
            type="password"
            placeholder="Xác nhận mật khẩu mới"
            value={passwordForm.confirmPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, confirmPass: e.target.value })
            }
          />
          {passwordForm.confirmPass && passwordForm.newPass !== passwordForm.confirmPass && (
            <p className="text-red-500 text-sm mt-1">Mật khẩu xác nhận không khớp</p>
          )}
        </div>

        <button 
          className="bg-gradient-to-r from-blue-500 to-orange-600 hover:from-blue-600 hover:to-orange-700 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:transform-none disabled:hover:shadow-none w-full sm:w-auto"
          onClick={handleChangePassword}
          disabled={passwordLoading}
        >
          {passwordLoading ? (
            <div className="flex items-center justify-center">
              <ClipLoader size={16} color="#fff" className="mr-2" />
              Đang xử lý...
            </div>
          ) : (
            "Đổi mật khẩu"
          )}
        </button>
      </div>
    </div>
  );
}