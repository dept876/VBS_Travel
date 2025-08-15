import SectionTitle from "./SectionTitle";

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

export default function BlogTeasers({ tips = [], news = [] }) {
  return (
    <section className="mt-8">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <SectionTitle title="Cẩm nang du lịch" action="Xem thêm" href="/blog/tips" />
          <div className="grid gap-2">
            {tips.map((p, i) => <Post key={i} {...p} />)}
          </div>
        </div>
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
