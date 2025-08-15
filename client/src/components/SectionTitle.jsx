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
