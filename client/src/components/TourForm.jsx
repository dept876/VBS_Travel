// TourForm.jsx - Component form thêm/sửa thông tin tour
// Quản lý form nhập liệu cho tour với validation và upload ảnh

// Import dependencies
import React, { useState } from "react"; // Hook quản lý state
import { storage } from "../firebase"; // Kết nối Firebase storage
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; // Functions xử lý upload ảnh

// Khởi tạo giá trị mặc định cho form
const empty = {
  title: "",
  summary: "",
  description: "",
  price: 0,
  currency: "VND",
  durationDays: 1,
  startLocation: "",
  destinations: "",
  startDates: "",
  seatsTotal: 10,
  seatsAvailable: 10,
  images: [],
  featured: false,
  status: "draft",
};

// =====================
// Component TourForm
// Props:
// - initial: giá trị khởi tạo form (mặc định: empty)
// - onSubmit: callback xử lý khi submit form
// - submitLabel: text cho nút submit (mặc định: "Lưu tour")
// =====================
export default function TourForm({ initial = empty, onSubmit, submitLabel = "Lưu tour" }) {
  const [form, setForm] = useState({
    ...empty,
    ...initial,
    destinations: Array.isArray(initial.destinations)
      ? initial.destinations.join(", ")
      : (initial.destinations || ""),
    startDates: Array.isArray(initial.startDates)
      ? initial.startDates.join(", ")
      : (initial.startDates || ""),
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function bind(name) {
    return {
      value: form[name],
      onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
    };
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      // Tạo đường dẫn lưu ảnh trong Firebase Storage
      const storageRef = ref(storage, `tours/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setForm((f) => ({ ...f, images: [...(f.images || []), url] }));
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.message || "Upload lỗi");
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage(idx) {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      durationDays: Number(form.durationDays),
      seatsTotal: Number(form.seatsTotal),
      seatsAvailable: Number(form.seatsAvailable),
      destinations: String(form.destinations)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      startDates: String(form.startDates)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (!payload.title || !payload.summary || !payload.description) {
      setError("Vui lòng nhập đầy đủ tiêu đề/tóm tắt/mô tả");
      return;
    }
    onSubmit?.(payload);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Tiêu đề</label>
          <input className="input" placeholder="Tour Đà Nẵng 3N2Đ" {...bind("title")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Giá (người)</label>
          <input type="number" className="input" placeholder="5000000" {...bind("price")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Số ngày</label>
          <input type="number" className="input" placeholder="3" {...bind("durationDays")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Điểm khởi hành</label>
          <input className="input" placeholder="TP.HCM" {...bind("startLocation")} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Tóm tắt</label>
        <textarea className="input" rows={2} placeholder="Khám phá biển xanh..." {...bind("summary")} />
      </div>
      <div>
        <label className="block text-sm font-medium">Mô tả chi tiết</label>
        <textarea className="input" rows={5} placeholder="Lịch trình ngày 1..." {...bind("description")} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Điểm đến (phân tách dấu phẩy)</label>
          <input className="input" placeholder="Đà Nẵng, Hội An" {...bind("destinations")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Ngày khởi hành (YYYY-MM-DD, phẩy)</label>
          <input className="input" placeholder="2025-09-01, 2025-09-15" {...bind("startDates")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Tổng chỗ</label>
          <input type="number" className="input" placeholder="30" {...bind("seatsTotal")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Còn trống</label>
          <input type="number" className="input" placeholder="25" {...bind("seatsAvailable")} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Ảnh</label>
        <div className="flex items-center gap-3 flex-wrap">
          {form.images?.map((url, i) => (
            <div key={i} className="relative w-28 h-20 rounded overflow-hidden border">
              <img src={url} alt={"img-" + i} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => handleRemoveImage(i)}
                className="absolute top-1 right-1 bg-white/80 rounded px-1 text-xs"
              >
                x
              </button>
            </div>
          ))}
          <label className="px-3 py-2 border rounded cursor-pointer">
            {uploading ? "Đang tải..." : "Tải ảnh"}
            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
          </label>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="btn-primary" type="submit">{submitLabel}</button>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm(f => ({ ...f, featured: e.target.checked }))}
          />
          Nổi bật
        </label>
        <select
          className="input w-auto"
          value={form.status}
          onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}
        >
          <option value="draft">Bản nháp</option>
          <option value="published">Xuất bản</option>
        </select>
      </div>
    </form>
  );
}
