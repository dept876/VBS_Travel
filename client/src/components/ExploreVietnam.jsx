// ExploreVietnam.jsx - Component hiển thị grid các vùng miền du lịch nổi bật của Việt Nam
// Sử dụng để hiển thị preview các điểm đến phổ biến trên trang chủ

// Import component tiêu đề section từ component con
import SectionTitle from "./SectionTitle";

// =====================
// Component ExploreVietnam chính
// props:
// - regions: mảng chứa thông tin các vùng miền
//   Mỗi region có dạng: { image, name, href }
// =====================
export default function ExploreVietnam({ regions = [] }) {
  return (
    <section className="mt-8">
      {/* Tiêu đề section với subtitle và nút xem tất cả */}
      <SectionTitle
        title="Khám phá Việt Nam"
        subtitle="Điểm đến nổi bật"
        action="Xem tất cả"
        href="/destinations"
      />

      {/* Grid hiển thị các vùng miền */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {regions.map((r, i) => (
          // Card cho mỗi vùng miền với hiệu ứng hover
          <a
            key={i}
            href={r.href || "/tours"}
            className="relative rounded-xl overflow-hidden group"
          >
            {/* Hình ảnh vùng miền với hiệu ứng scale khi hover */}
            <img
              src={r.image}
              alt={r.name}
              className="w-full h-28 md:h-36 object-cover group-hover:scale-105 transition"
            />
            {/* Lớp overlay tối màu */}
            <div className="absolute inset-0 bg-black/30" />
            {/* Tên vùng miền */}
            <div className="absolute bottom-2 left-2 text-white font-semibold drop-shadow">
              {r.name}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
