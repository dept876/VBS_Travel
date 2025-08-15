// src/components/UserMenu.jsx
import { useEffect, useRef, useState } from "react";

/** Màu nền ổn định từ chuỗi (uid/email) */
function stringToColor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  const hue = Math.abs(h) % 360;
  return `hsl(${hue} 70% 50%)`;
}

/** Lấy chữ viết tắt từ tên hoặc email */
function getInitials(name = "", email = "") {
  const n = (name || "").trim();
  if (n) {
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "U";
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return email?.[0]?.toUpperCase() || "U";
}

/** Avatar: có ảnh thì hiện ảnh, không thì vòng tròn + chữ */
function Avatar({ size = 36, name, email, uid, avatarUrl }) {
  const initials = getInitials(name, email);
  const bg = stringToColor(uid || email || name || "user");
  const s = { width: size, height: size };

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

export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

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

  const name = user?.displayName || user?.email || "Tài khoản";
  const email = user?.email || "";
  const uid = user?.uid || "";
  const avatarUrl = user?.avatarUrl || ""; // nếu sau này có ảnh thật

  const handleLogout = async () => {
    try {
      await onLogout?.();   // gọi hàm logout được truyền từ Header
    } finally {
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={boxRef}>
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

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-gray-200 bg-white shadow-lg p-2 z-50"
        >
          <div className="px-3 py-2 text-sm text-gray-600">
            <div className="font-medium text-gray-900 truncate">{name}</div>
            <div className="truncate">{email}</div>
          </div>
          <hr className="my-2" />

          <a
            href="/account"
            role="menuitem"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            {/* Icon user */}
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <path d="M20 21a8 8 0 1 0-16 0" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="8" r="4" strokeWidth="2" />
            </svg>
            Quản lý tài khoản
          </a>

          <a
            href="/orders"
            role="menuitem"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            {/* Icon history */}
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <path d="M3 12a9 9 0 1 0 3-6.7" strokeWidth="2" strokeLinecap="round" />
              <path d="M3 3v6h6" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 7v5l3 3" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Lịch sử mua hàng
          </a>

          <button
            type="button"
            onClick={handleLogout}
            role="menuitem"
            className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-red-600"
          >
            {/* Icon logout */}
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
