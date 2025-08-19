// HeroBanner.jsx - Component banner chính hiển thị ở trang chủ
// Tạo slideshow với các ảnh và thông tin, kèm thanh tìm kiếm

// Import hooks từ React để quản lý state và side effects
import { useState, useEffect } from "react";

// =====================
// Component HeroBanner chính
// props:
// - slides: mảng chứa thông tin các slide (image, title, subtitle)
// =====================
export default function HeroBanner({ slides }) {
  // State quản lý slide hiện tại
  const [current, setCurrent] = useState(0);

  // Effect tự động chuyển slide
  useEffect(() => {
    // Tự động đổi slide sau 5 giây
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Hàm điều khiển chuyển slide
  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden">
      {/* Các slide */}
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-700 ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
          />
          {/* Overlay chữ */}
          <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-center text-white px-4">
            <h2 className="text-2xl md:text-4xl font-bold mb-2">{slide.title}</h2>
            <p className="text-lg md:text-xl mb-4">{slide.subtitle}</p>
          </div>
        </div>
      ))}

      {/* Nút điều hướng */}
      <button
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60"
      >
        ❮
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60"
      >
        ❯
      </button>

      {/* Ô tìm kiếm */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-11/12 md:w-1/2">
        <div className="flex bg-white rounded-full shadow-lg overflow-hidden">
          <input
            type="text"
            placeholder="Bạn muốn đi đâu?"
            className="flex-1 px-4 py-2 text-gray-700 focus:outline-none"
          />
          <button className="px-4 bg-orange-500 text-white font-semibold hover:bg-orange-600">
            🔍
          </button>
        </div>
      </div>
    </div>
  );
}
