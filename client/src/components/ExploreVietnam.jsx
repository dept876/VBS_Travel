import SectionTitle from "./SectionTitle";

export default function ExploreVietnam({ regions = [] }) {
  return (
    <section className="mt-8">
      <SectionTitle title="Khám phá Việt Nam" subtitle="Điểm đến nổi bật" action="Xem tất cả" href="/destinations" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {regions.map((r, i) => (
          <a key={i} href={r.href || "/tours"} className="relative rounded-xl overflow-hidden group">
            <img src={r.image} alt={r.name} className="w-full h-28 md:h-36 object-cover group-hover:scale-105 transition" />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute bottom-2 left-2 text-white font-semibold drop-shadow">{r.name}</div>
          </a>
        ))}
      </div>
    </section>
  );
}
