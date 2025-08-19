// SectionTitle.jsx - Component tiêu đề cho các section
// Hiển thị tiêu đề, phụ đề và link hành động tùy chọn

// =====================
// Component SectionTitle
// props:
// - title: tiêu đề chính
// - subtitle: tiêu đề phụ (optional)
// - action: text cho link hành động (optional)
// - href: đường dẫn cho link hành động (default: "#")
// =====================
export default function SectionTitle({ title, subtitle, action, href = "#" }) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        <h2 className="text-xl md:text-2xl font-bold">{title}</h2>
        {subtitle && <p className="text-gray-500 text-sm">{subtitle}</p>}
      </div>
      {action && <a href={href} className="text-sm text-orange-600 hover:underline">{action}</a>}
    </div>
  );
}
