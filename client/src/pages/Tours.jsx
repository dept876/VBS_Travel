import React, { useEffect, useState } from "react";
import TourCard from "../components/TourCard";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export default function ToursPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");

        // Lấy tour có status = "published" từ Firestore
        const col = collection(db, "tours");
        const q = query(col, where("status", "==", "published"));
        const snap = await getDocs(q);
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));

        setItems(data);
      } catch (err) {
        setError(err.message || "Lỗi tải tour");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Tour du lịch</h1>
      {loading && <p>Đang tải...</p>}
      {!loading && error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="text-gray-500">Chưa có tour.</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {!loading &&
          !error &&
          items.map((t) => <TourCard key={t.id} tour={t} />)}
      </div>
    </div>
  );
}
