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

  const filteredTours = toursData.filter((tour) => {
    return (
      (filters.startLocation === "" ||
        tour.startLocation === filters.startLocation) &&
      (filters.durationDays === "" ||
        tour.durationDays === Number(filters.durationDays)) &&
      (filters.minPrice === "" || tour.price >= Number(filters.minPrice)) &&
      (filters.maxPrice === "" || tour.price <= Number(filters.maxPrice)) &&
      (filters.destination === "" ||
        tour.destinations.includes(filters.destination))
    );
  });

  return (
    <div className="grid grid-cols-4 gap-4">
      {/* Bộ lọc bên phải */}
      <div className="col-span-1 p-4 border rounded">
        <h3 className="font-bold mb-2">Lọc & Sắp xếp</h3>
        <select
          value={filters.startLocation}
          onChange={(e) =>
            setFilters({ ...filters, startLocation: e.target.value })
          }
          className="w-full border p-2 mb-2"
        >
          <option value="">Tất cả điểm khởi hành</option>
          <option value="Hồ Chí Minh">Hồ Chí Minh</option>
          <option value="Hà Nội">Hà Nội</option>
        </select>
        <input
          type="number"
          placeholder="Thời gian tour (ngày)"
          value={filters.durationDays}
          onChange={(e) =>
            setFilters({ ...filters, durationDays: e.target.value })
          }
          className="w-full border p-2 mb-2"
        />
        <input
          type="number"
          placeholder="Giá từ"
          value={filters.minPrice}
          onChange={(e) =>
            setFilters({ ...filters, minPrice: e.target.value })
          }
          className="w-full border p-2 mb-2"
        />
        <input
          type="number"
          placeholder="Đến"
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters({ ...filters, maxPrice: e.target.value })
          }
          className="w-full border p-2 mb-2"
        />
        <input
          type="text"
          placeholder="Điểm đến"
          value={filters.destination}
          onChange={(e) =>
            setFilters({ ...filters, destination: e.target.value })
          }
          className="w-full border p-2 mb-2"
        />
      </div>

      {/* Danh sách tour */}
      <div className="col-span-3 grid gap-4">
        {filteredTours.map((tour) => (
          <div key={tour.id} className="p-4 border rounded shadow">
            <h2 className="text-lg font-bold">{tour.title}</h2>
            <p>Xuất phát: {tour.startLocation}</p>
            <p>Thời gian: {tour.durationDays} ngày</p>
            <p>
              Giá:{" "}
              <span className="text-red-600 font-bold">
                {tour.price.toLocaleString()} {tour.currency}
              </span>{" "}
              <del>{tour.oldPrice.toLocaleString()}</del>
            </p>
            <button className="mt-2 px-3 py-1 bg-orange-500 text-white rounded">
              Xem chi tiết
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TourList;
