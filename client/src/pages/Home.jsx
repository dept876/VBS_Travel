// src/pages/Home.jsx
import HeroBanner from "../components/HeroBanner";
import ToursCarousel from "../components/ToursCarousel";
import ExploreVietnam from "../components/ExploreVietnam";
import BlogTeasers from "../components/BlogTeasers";

const img = (q) => `https://images.unsplash.com/${q}&auto=format&fit=crop&w=1400&q=60`;

export default function Home() {
  const slides = [
    {
      image:"https://tse3.mm.bing.net/th/id/OIP.5DAGUHJI3_FxT9bvICk4zAHaE8?rs=1&pid=ImgDetMain&o=7&rm=3",
      title: "Hàn Quốc 5N4Đ • Seoul – Nami – Everland",
      subtitle: "Lịch khởi hành: Tháng 8–12",
      price: "Chỉ từ 14.990.000 đ",
      cta: "Xem chi tiết",
      href: "/tours/korea-5n4d",
    },
    {
      image: img("photo-1526772662000-3f88f10405ff?ixlib=rb-4.0.3"),
      title: "Châu Âu Mùa Thu • 10N9Đ",
      subtitle: "Paris – Lucerne – Venice",
      price: "Ưu đãi 5.000.000 đ",
      cta: "Đặt ngay",
      href: "/tours/europe-autumn",
    },
    {
      image: img("photo-1512453979798-5ea266f8880c?ixlib=rb-4.0.3"),
      title: "Nhật Bản Hoa Anh Đào • 6N5Đ",
      subtitle: "Tokyo – Kyoto – Osaka",
      price: "Chỉ từ 26.900.000 đ",
      cta: "Khám phá",
      href: "/tours/japan-sakura",
    },
  ];

  const promos = [
    { image: img("photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3"), title: "Combo Phú Quốc 3N2Đ", location: "Phú Quốc", rating: 4.9, reviews: 210, price: "3.990.000 đ" },
    {
      image: "https://static.vinwonders.com/2022/12/du-lich-nghi-duong-banner.jpg", title: "Tour Côn Đảo Tâm Linh", location: "Vũng Tàu",rating: 4.8, reviews: 98, price: "2.690.000 đ"
    },
    { image: img("photo-1519125323398-675f0ddb6308?ixlib=rb-4.0.3"), title: "Nha Trang – VinWonder", location: "Nha Trang", rating: 4.7, reviews: 180, price: "2.990.000 đ" },
    { image: img("photo-1472214103451-9374bd1c798e?ixlib=rb-4.0.3"), title: "Hạ Long du thuyền 5*", location: "Quảng Ninh", rating: 4.9, reviews: 320, price: "5.990.000 đ" },
    { image: img("photo-1500530855697-b586d89ba3ee?ixlib=rb-4.0.3"), title: "Đà Lạt săn mây 3N2Đ", location: "Đà Lạt", rating: 4.8, reviews: 150, price: "2.390.000 đ" },
  ];

  const trending = [
    { image: img("photo-1512453979798-5ea266f8880c?ixlib=rb-4.0.3"), title: "Seoul – Nami – Everland 5N4Đ", location: "Hàn Quốc", price: "14.990.000 đ" },
    { image: img("photo-1526772662000-3f88f10405ff?ixlib=rb-4.0.3"), title: "Paris – Lucerne – Venice 10N9Đ", location: "Châu Âu", price: "49.900.000 đ" },
    { image: img("photo-1500534314209-a25ddb2bd429?ixlib=rb-4.0.3"), title: "Bangkok – Pattaya 4N3Đ", location: "Thái Lan", price: "6.990.000 đ" },
    { image: "https://www.urlaubstracker.de/wp-content/uploads/2018/03/indonesien-bali-indischer-ozean.jpg", title: "Bali nghỉ dưỡng 5N4Đ", location: "Indonesia", price: "12.900.000 đ" },
  ];

  const domestic = [
    { image: img("photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3"), title: "Tour Hạ Long 2N1Đ", location: "Quảng Ninh", price: "1.990.000 đ" },
    { image: "https://tse3.mm.bing.net/th/id/OIP.lmOSh4__DVScQiGPX_z8gAHaE7?rs=1&pid=ImgDetMain&o=7&rm=3", title: "Tour Nha Trang 3N2Đ", location: "Khánh Hòa", price: "2.990.000 đ" },
    { image: "https://megatravel.vn/wp-content/uploads/2020/10/du-lich-phu-quoc-megatravel-scaled.gif?v=1604104528", title: "Tour Phú Quốc 4N3Đ", location: "Kiên Giang", price: "4.590.000 đ" },
    { image: img("photo-1505764706515-aa95265c5abc?ixlib=rb-4.0.3"), title: "Tour Đà Nẵng – Hội An", location: "Miền Trung", price: "3.490.000 đ" },
  ];

  const regions = [
    { name: "Hạ Long", image: img("photo-1526485797145-1f9613d1c38b?ixlib=rb-4.0.3") },
    { name: "Đà Nẵng", image: img("photo-1505764706515-aa95265c5abc?ixlib=rb-4.0.3") },
    { name: "Ninh Thuận", image: img("photo-1516483638261-f4dbaf036963?ixlib=rb-4.0.3") },
    { name: "Miền Tây", image: img("photo-1542038386-2d2750e28b18?ixlib=rb-4.0.3") },
  ];

  const tips = [
    { image: img("photo-1500530855697-b586d89ba3ee?ixlib=rb-4.0.3"), title: "9 mẹo đóng gói hành lý gọn nhẹ cho chuyến đi biển" },
    { image: img("photo-1526772662000-3f88f10405ff?ixlib=rb-4.0.3"), title: "Checklist xin visa tự túc Châu Âu 2025" },
    { image: img("photo-1519125323398-675f0ddb6308?ixlib=rb-4.0.3"), title: "Bí kíp săn vé máy bay giá rẻ cuối tuần" },
  ];

  const news = [
    { image: img("photo-1472214103451-9374bd1c798e?ixlib=rb-4.0.3"), title: "VBS Travel ra mắt tuyến charter Phú Quốc – Seoul" },
    { image: img("photo-1543340713-8b1f4d38f2d4?ixlib=rb-4.0.3"), title: "Ưu đãi hè: giảm đến 5 triệu cho tour Châu Âu" },
    { image: img("photo-1512453979798-5ea266f8880c?ixlib=rb-4.0.3"), title: "Thông báo lịch nghỉ lễ & hotline hỗ trợ 24/7" },
  ];

  return (
    <div className="space-y-8">
      <HeroBanner slides={slides} />
      <ToursCarousel title="Chương trình khuyến mãi mới nhất" action="Xem thêm" href="/promotions" items={promos} />
      <ToursCarousel title="Tour đang xu hướng" action="Xem tất cả" href="/tours/trending" items={trending} />
      <ToursCarousel title="Tour trong nước Lễ 2/9" action="Xem tất cả" href="/tours/domestic" items={domestic} />
      <ExploreVietnam regions={regions} />
      <BlogTeasers tips={tips} news={news} />
    </div>
  );
}
