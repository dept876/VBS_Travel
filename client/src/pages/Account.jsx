import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";
import {
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";
import toast, { Toaster } from "react-hot-toast";
import ClipLoader from "react-spinners/ClipLoader"; // Thư viện loading

export default function Account() {
  const { user, profile } = useAuth();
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
  const [pageLoading, setPageLoading] = useState(true); // Loading khi tải trang

  const [passwordForm, setPasswordForm] = useState({
    oldPass: "",
    newPass: "",
    confirmPass: "",
  });

  // Load danh sách tỉnh và dữ liệu hồ sơ
  useEffect(() => {
    Promise.all([
      fetch("https://esgoo.net/api-tinhthanh/1/0.htm").then((res) => res.json()),
    ])
      .then(([provincesData]) => {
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
    setLoading(true);
    try {
      const fullAddress = `${form.street}, ${form.ward}, ${form.district}, ${form.province}`;
      const ref = doc(db, "profiles", user.uid);
      await updateDoc(ref, {
        ...form,
        addressDetail: fullAddress,
        updatedAt: new Date(),
      });
      toast.success("Cập nhật thông tin thành công!");
    } catch {
      toast.error("Lỗi khi cập nhật thông tin!");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (
      !passwordForm.oldPass ||
      !passwordForm.newPass ||
      !passwordForm.confirmPass
    ) {
      toast.error("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirmPass) {
      toast.error("Mật khẩu mới và xác nhận không khớp!");
      return;
    }
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        passwordForm.oldPass
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, passwordForm.newPass);
      toast.success("Đổi mật khẩu thành công!");
      setPasswordForm({ oldPass: "", newPass: "", confirmPass: "" });
    } catch {
      toast.error("Lỗi khi đổi mật khẩu! Kiểm tra mật khẩu cũ.");
    }
  };

  if (pageLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <ClipLoader size={50} color="#f97316" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold mb-4">Quản lý tài khoản</h1>

      {/* Thông tin cá nhân */}
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Thông tin cá nhân</h2>
        <div>
          <label className="block text-sm font-medium">Mã khách hàng</label>
          <input
            type="text"
            value={profile?.customerId || ""}
            readOnly
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Họ tên</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={user.email || ""}
            readOnly
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Số điện thoại</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Số nhà / Đường</label>
          <input
            type="text"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium">Tỉnh / Thành phố</label>
            <select
              value={`${form.province}|${form.provinceId}`}
              onChange={handleProvinceChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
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
            <label className="block text-sm font-medium">Quận / Huyện</label>
            <select
              value={`${form.district}|${form.districtId}`}
              onChange={handleDistrictChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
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
            <label className="block text-sm font-medium">Phường / Xã</label>
            <select
              value={`${form.ward}|${form.wardId}`}
              onChange={handleWardChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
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
          <label className="block text-sm font-medium">Địa chỉ cụ thể</label>
          <input
            type="text"
            value={`${form.street}, ${form.ward}, ${form.district}, ${form.province}`}
            readOnly
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-100"
          />
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="mt-4 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
        >
          {loading ? <ClipLoader size={20} color="#fff" /> : "Cập nhật thông tin"}
        </button>
      </div>

      {/* Đổi mật khẩu */}
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold border-b pb-2">Đổi mật khẩu</h2>
        <div>
          <label className="block text-sm font-medium">Mật khẩu cũ</label>
          <input
            type="password"
            value={passwordForm.oldPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, oldPass: e.target.value })
            }
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Mật khẩu mới</label>
          <input
            type="password"
            value={passwordForm.newPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, newPass: e.target.value })
            }
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Nhập lại mật khẩu mới</label>
          <input
            type="password"
            value={passwordForm.confirmPass}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, confirmPass: e.target.value })
            }
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
          />
        </div>
        <button
          onClick={handleChangePassword}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Đổi mật khẩu
        </button>
      </div>
    </div>
  );
}