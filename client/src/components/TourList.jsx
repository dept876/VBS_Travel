import React, { useState } from "react";
import toursData from "../data/tours.demo";

const TourList = () => {
  const [filters, setFilters] = useState({
    startLocation: "",
    durationDays: "",
    minPrice: "",
    maxPrice: "",
    destination: "",
  });

  // Hàm lọc tour
  const filteredTours = toursData.filter((tour) => {
    return (
      (filters.startLocation === "" ||
        tour.startLocation === filters.startLocation) &&
      (filters.durationDays === "" ||
        tour.durationDays === Number(filters.durationDays)) &&
      (filters.minPrice === "" || tour.price >= Number(filters.minPrice)) &&
      (filters.maxPrice === "" || tour.price <= Number(filters.maxPrice)) &&
      (filters.destination === "" ||
        tour.destinations.some((d) =>
          d.toLowerCase().includes(filters.destination.toLowerCase())
        ))
    );
  });

  return (
    <div className="grid grid-cols-4 gap-4 p-4">
      {/* Bộ lọc */}
      <div className="col-span-1 p-4 border rounded-lg shadow bg-white">
        <h3 className="font-bold text-lg mb-3">Lọc Tour</h3>

        {/* Điểm xuất phát */}
        <select
          value={filters.startLocation}
          onChange={(e) =>
            setFilters({ ...filters, startLocation: e.target.value })
          }
          className="w-full border p-2 mb-3 rounded"
        >
          <option value="">Tất cả điểm khởi hành</option>
          <option value="Hồ Chí Minh">Hồ Chí Minh</option>
          <option value="Hà Nội">Hà Nội</option>
        </select>

        {/* Số ngày */}
        <input
          type="number"
          placeholder="Số ngày"
          value={filters.durationDays}
          onChange={(e) =>
            setFilters({ ...filters, durationDays: e.target.value })
          }
          className="w-full border p-2 mb-3 rounded"
        />

        {/* Giá từ */}
        <input
          type="number"
          placeholder="Giá từ"
          value={filters.minPrice}
          onChange={(e) =>
            setFilters({ ...filters, minPrice: e.target.value })
          }
          className="w-full border p-2 mb-3 rounded"
        />

        {/* Giá đến */}
        <input
          type="number"
          placeholder="Đến"
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters({ ...filters, maxPrice: e.target.value })
          }
          className="w-full border p-2 mb-3 rounded"
        />

        {/* Điểm đến */}
        <input
          type="text"
          placeholder="Điểm đến"
          value={filters.destination}
          onChange={(e) =>
            setFilters({ ...filters, destination: e.target.value })
          }
          className="w-full border p-2 mb-3 rounded"
        />
      </div>

      {/* Danh sách tour */}
      <div className="col-span-3 grid gap-4">
        {filteredTours.length > 0 ? (
          filteredTours.map((tour) => (
            <div
              key={tour.id}
              className="p-4 border rounded-lg shadow bg-white flex flex-col"
            >
              <h2 className="text-lg font-bold mb-1">{tour.title}</h2>
              <p>🚩 Xuất phát: {tour.startLocation}</p>
              <p>🕒 Thời gian: {tour.durationDays} ngày</p>
              <p>
                💰{" "}
                <span className="text-red-600 font-bold">
                  {tour.price.toLocaleString()} {tour.currency}
                </span>{" "}
                <del className="text-gray-500 ml-2">
                  {tour.oldPrice.toLocaleString()}
                </del>
              </p>
              <p>📍 Điểm đến: {tour.destinations.join(", ")}</p>
              <button className="mt-3 px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600">
                Xem chi tiết
              </button>
            </div>
          ))
        ) : (
          <p className="col-span-3 text-center text-gray-500">
            Không tìm thấy tour phù hợp
          </p>
        )}
      </div>
    </div>
  );
};

export default TourList;
