// UserMenu.jsx - Component hiển thị menu người dùng (avatar, thông tin, thao tác logout, điều hướng tài khoản).
// Sử dụng cho giao diện sau khi người dùng đã đăng nhập.

// Import các hook React để quản lý trạng thái, tham chiếu DOM, và hiệu ứng
import { useEffect, useRef, useState } from "react";

// =====================
// Hàm tiện ích cho avatar
// =====================

// Tạo màu nền avatar dựa trên chuỗi đầu vào (uid/email/name)
function stringToColor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  const hue = Math.abs(h) % 360;
  return `hsl(${hue} 70% 50%)`;
}

// Lấy ký tự viết tắt từ tên hoặc email
function getInitials(name = "", email = "") {
  const n = (name || "").trim();
  if (n) {
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "U";
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return email?.[0]?.toUpperCase() || "U";
}

// Component Avatar hiển thị hình đại diện người dùng
function Avatar({ size = 36, name, email, uid, avatarUrl }) {
  const initials = getInitials(name, email);
  const bg = stringToColor(uid || email || name || "user");
  const s = { width: size, height: size };

  // Nếu có avatarUrl thì hiển thị ảnh, nếu không thì hiển thị chữ viết tắt
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || email || "User"}
        className="rounded-full object-cover border border-gray-200"
        style={s}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold border border-gray-200"
      style={{ ...s, background: bg }}
      aria-label={name || email || "User"}
      title={name || email || "User"}
    >
      {initials}
    </div>
  );
}

// =====================
// Component UserMenu chính
// =====================
export default function UserMenu({ user, profile, loadingProfile, onLogout }) {
  // State quản lý trạng thái mở/đóng menu
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Xử lý đóng menu khi click ra ngoài hoặc nhấn Escape
  useEffect(() => {
    const onDocClick = (e) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  // Lấy thông tin người dùng để hiển thị
  const name = user?.displayName || user?.email || "Tài khoản";
  const email = user?.email || "";
  const uid = user?.uid || "";
  const customerCode = profile?.customerCode || "";
  const avatarUrl = user?.avatarUrl || "";

  // Xử lý logout khi người dùng chọn
  const handleLogout = async () => {
    try {
      await onLogout?.();
    } finally {
      setOpen(false);
    }
  };

  // Xử lý copy mã khách hàng hoặc uid vào clipboard
  const handleCopyId = () => {
    const idToCopy = customerCode || uid;
    navigator.clipboard.writeText(idToCopy)
      .then(() => {
        // Hiển thị thông báo nhỏ khi copy thành công
        const el = document.createElement('div');
        el.className = 'fixed top-4 right-4 bg-black text-white px-4 py-2 rounded text-sm z-50';
        el.textContent = 'Đã sao chép ID';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 2000);
      })
      .catch(err => console.error('Không thể sao chép:', err));
  };

  // =====================
  // Render giao diện menu người dùng
  // =====================
  return (
    <div className="relative" ref={boxRef}>
      {/* Nút avatar và tên người dùng */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 focus:outline-none"
        aria-haspopup="menu"
        aria-expanded={open}
        title={name}
      >
        <Avatar name={name} email={email} uid={uid} avatarUrl={avatarUrl} size={38} />
        <span className="hidden sm:block text-sm">
          Xin chào, <b>{user?.displayName || user?.email}</b>
        </span>
      </button>

      {/* Menu dropdown khi open = true */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-gray-200 bg-white shadow-lg p-2 z-50"
        >
          {/* Thông tin người dùng */}
          <div className="px-3 py-2 text-sm text-gray-600">
            <div className="font-medium text-gray-900 truncate">{name}</div>
            <div className="truncate">{email}</div>

            <div className="text-xs text-gray-500 mt-1 break-all flex items-center gap-2">
              ID:{" "}
              <span className="font-mono font-semibold text-blue-600">
                {loadingProfile ? "Đang tải..." : customerCode || "Chưa có"}
              </span>
              {!loadingProfile && (customerCode || uid) && (
                <button
                  onClick={handleCopyId}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                  title="Sao chép ID"
                >
                  <svg
                    className="w-3 h-3 text-gray-500 hover:text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <hr className="my-2" />

          {/* Link quản lý tài khoản */}
          <a
            href="/account"
            role="menuitem"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <path d="M20 21a8 8 0 1 0-16 0" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="8" r="4" strokeWidth="2" />
            </svg>
            Quản lý tài khoản
          </a>

          {/* Link lịch sử mua hàng */}
          <a
            href="/orders"
            role="menuitem"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <path d="M3 12a9 9 0 1 0 3-6.7" strokeWidth="2" strokeLinecap="round" />
              <path d="M3 3v6h6" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 7v5l3 3" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Lịch sử mua hàng
          </a>

          {/* Nút đăng xuất */}
          <button
            type="button"
            onClick={handleLogout}
            role="menuitem"
            className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-red-600"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <path d="M15 12H3" strokeWidth="2" strokeLinecap="round" />
              <path d="M8 7l-5 5 5 5" strokeWidth="2" strokeLinecap="round" />
              <path d="M21 3v18" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}