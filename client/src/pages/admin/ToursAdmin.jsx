import React, { useEffect, useState } from "react";
import TourForm from "../../components/TourForm";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function AdminToursPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  async function refresh() {
    try {
      const snap = await getDocs(collection(db, "tours"));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setItems(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi tải danh sách");
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(payload) {
    try {
      await addDoc(collection(db, "tours"), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowForm(false);
      await refresh();
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi tạo tour");
    }
  }

  async function handleUpdate(payload) {
    if (!editing) return;
    try {
      const ref = doc(db, "tours", editing.id);
      await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
      setEditing(null);
      await refresh();
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi cập nhật tour");
    }
  }

  async function handlePublish(id) {
    try {
      const ref = doc(db, "tours", id);
      await updateDoc(ref, { status: "published", updatedAt: serverTimestamp() });
      await refresh();
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi xuất bản tour");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteDoc(doc(db, "tours", id));
      await refresh();
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi xoá tour");
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Quản lý Tour</h1>
        <div className="flex items-center gap-2">
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Thêm tour
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-lg mb-3">
          {error}
        </div>
      )}

      {showForm && (
        <div className="p-4 border rounded-xl bg-white mb-6">
          <h2 className="font-semibold mb-3">
            {editing ? "Sửa tour" : "Thêm tour"}
          </h2>
          <TourForm
            initial={editing || undefined}
            onSubmit={editing ? handleUpdate : handleCreate}
            submitLabel={editing ? "Cập nhật" : "Tạo tour"}
          />
        </div>
      )}

      <div className="overflow-auto rounded-xl border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">Tiêu đề</th>
              <th className="px-3 py-2">Giá</th>
              <th className="px-3 py-2">Số ngày</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-3 py-2 max-w-[380px]">
                  <div className="font-medium line-clamp-1">{t.title}</div>
                  <div className="text-gray-500 line-clamp-1">{t.summary}</div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {t.price?.toLocaleString()} {t.currency || "VND"}
                </td>
                <td className="px-3 py-2 text-center">{t.durationDays}N</td>
                <td className="px-3 py-2 text-center">
                  <span
                    className={
                      "px-2 py-1 rounded text-xs " +
                      (t.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700")
                    }
                  >
                    {t.status}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      className="btn"
                      onClick={() => {
                        setEditing(t);
                        setShowForm(true);
                      }}
                    >
                      Sửa
                    </button>
                    {t.status !== "published" && (
                      <button
                        className="btn"
                        onClick={() => handlePublish(t.id)}
                      >
                        Xuất bản
                      </button>
                    )}
                    <button
                      className="btn-danger"
                      onClick={() => {
                        if (window.confirm("Xoá tour này?")) {
                          handleDelete(t.id);
                        }
                      }}
                    >
                      Xoá
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
