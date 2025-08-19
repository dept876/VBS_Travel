// BlogTeasers.jsx - Component hiển thị danh sách các bài viết tin tức và cẩm nang du lịch
// Sử dụng để hiển thị preview các bài viết trên trang chủ hoặc các section khác

// Import component tiêu đề section từ component con
import SectionTitle from "./SectionTitle";

// =====================
// Component Post - Hiển thị một bài viết preview
// props:
// - image: đường dẫn hình ảnh bài viết
// - title: tiêu đề bài viết  
// - href: link đến bài viết chi tiết
// =====================
function Post({ image, title, href = "#" }) {
  return (
    <a href={href} className="flex gap-3 p-2 rounded-lg hover:bg-gray-50">
      <img src={image} alt={title} className="w-24 h-16 object-cover rounded" />
      <div className="text-sm">
        <h4 className="font-medium line-clamp-2">{title}</h4>
        <p className="text-xs text-gray-500 mt-0.5">VBS Travel</p>
      </div>
    </a>
  );
}

// =====================
// Component BlogTeasers chính
// props:
// - tips: mảng các bài viết cẩm nang du lịch
// - news: mảng các bài viết tin tức
// =====================
export default function BlogTeasers({ tips = [], news = [] }) {
  return (
    <section className="mt-8">
      {/* Grid chia 2 cột cho desktop */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Cột cẩm nang du lịch */}
        <div>
          <SectionTitle title="Cẩm nang du lịch" action="Xem thêm" href="/blog/tips" />
          <div className="grid gap-2">
            {tips.map((p, i) => <Post key={i} {...p} />)}
          </div>
        </div>

        {/* Cột tin tức */}
        <div>
          <SectionTitle title="Bản tin VBS Travel" action="Xem thêm" href="/blog/news" />
          <div className="grid gap-2">
            {news.map((p, i) => <Post key={i} {...p} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
