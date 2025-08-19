// TourCard.jsx - Component hiển thị thông tin tóm tắt một tour du lịch
// Sử dụng để hiển thị trong danh sách tour, carousel và các section khác

// =====================
// Component TourCard
// Props:
// - image: đường dẫn ảnh tour
// - title: tên tour
// - location: địa điểm 
// - rating: đánh giá (mặc định: 4.8)
// - reviews: số lượt đánh giá (mặc định: 120)
// - price: giá tour (mặc định: "Liên hệ")
// - href: link chi tiết tour (mặc định: "/tours")
// =====================
export default function TourCard({ image, title, location, rating = 4.8, reviews = 120, price = "Liên hệ", href = "/tours" }) {
  return (
    <a href={href} className="block bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">
      <div className="relative">
        <img src={image} alt={title} className="w-full h-36 md:h-40 object-cover" />
        <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">Hot</span>
      </div>
      <div className="p-3">
        <h3 className="font-semibold line-clamp-2">{title}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{location}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="text-xs text-gray-600">⭐ {rating} <span className="text-gray-400">({reviews})</span></div>
          <div className="text-orange-600 font-bold">{price}</div>
        </div>
      </div>
    </a>
  );
}
