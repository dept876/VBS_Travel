// ToursCarousel.jsx - Component carousel hiển thị danh sách các tour
// Tạo carousel tự động chuyển slide với khả năng responsive và loop vô tận

// Import các hooks cần thiết từ React
import { useEffect, useMemo, useRef, useState } from "react";
import TourCard from "./TourCard"; // Component hiển thị từng tour
import SectionTitle from "./SectionTitle"; // Component tiêu đề section

// =====================
// Component ToursCarousel
// Props:
// - title: tiêu đề section
// - subtitle: phụ đề section
// - action: text cho nút hành động
// - href: link cho nút hành động
// - items: mảng các tour để hiển thị
// - autoplay: tự động chạy (mặc định: false)
// - interval: thời gian giữa các lần chuyển (ms, mặc định: 4000)
// =====================
export default function ToursCarousel({
  title,
  subtitle,
  action,
  href,
  items = [],
  autoplay = false,
  interval = 4000,
}) {
  // Kích thước một card + khoảng cách (phải cố định để translateX chuẩn)
  const CARD_W = 240;    // px (khớp class w-[240px] bên dưới)
  const GAP = 16;        // px (khớp style gap)
  const STEP = CARD_W + GAP;

  const wrapRef = useRef(null);
  const timerRef = useRef(null);
  const [perView, setPerView] = useState(4);  // số card hiển thị
  const [index, setIndex] = useState(0);      // index đang đứng (trên mảng đã clone)
  const [noTrans, setNoTrans] = useState(false);
  const [paused, setPaused] = useState(false);

  // Tính perView theo độ rộng khung
  useEffect(() => {
    const measure = () => {
      const w = wrapRef.current?.offsetWidth || 0;
      const p = Math.max(1, Math.floor((w + GAP) / STEP)); // +GAP để tránh hụt
      setPerView(p);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [GAP, STEP]); // Thêm STEP và GAP vào dependency array

  // Tạo mảng clone hai đầu để loop: tail(perView) + items + head(perView)
  const loopItems = useMemo(() => {
    if (!items.length) return [];
    const head = items.slice(0, perView);
    const tail = items.slice(-perView);
    return [...tail, ...items, ...head];
  }, [items, perView]);

  // Khởi tạo index về phần thật đầu tiên
  useEffect(() => {
    if (!items.length) return;
    setIndex(perView); // bắt đầu tại phần tử thật đầu tiên
  }, [perView, items.length]);

  // Di chuyển
  const go = (delta) => setIndex((i) => i + delta);

  // Sau khi chạy hết clone bên phải/trái thì nhảy "không transition" về phần thật
  const handleTransitionEnd = () => {
    const firstReal = perView;
    const lastReal = perView + items.length - 1;

    if (index > lastReal) {
      // đã bước sang clone bên phải -> nhảy về phần thật tương ứng
      setNoTrans(true);
      setIndex(firstReal);
    } else if (index < firstReal) {
      // đã bước sang clone bên trái -> nhảy về phần thật cuối
      setNoTrans(true);
      setIndex(lastReal);
    }
  };

  // Bật lại transition ngay frame sau khi "teleport"
  useEffect(() => {
    if (!noTrans) return;
    const id = requestAnimationFrame(() => setNoTrans(false));
    return () => cancelAnimationFrame(id);
  }, [noTrans]);

  // Autoplay
  useEffect(() => {
    if (!autoplay || !items.length) return;
    clearInterval(timerRef.current);
    if (!paused) {
      timerRef.current = setInterval(() => go(1), interval);
    }
    return () => clearInterval(timerRef.current);
  }, [autoplay, interval, paused, items.length]);

  const trackStyle = {
    transform: `translateX(-${index * STEP}px)`,
    transition: noTrans ? "none" : "transform 420ms ease",
    gap: `${GAP}px`,
  };

  return (
    <section className="mt-8">
      <SectionTitle title={title} subtitle={subtitle} action={action} href={href} />

      <div
        className="relative"
        ref={wrapRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="overflow-hidden">
          <div
            className="flex items-stretch"
            style={trackStyle}
            onTransitionEnd={handleTransitionEnd}
          >
            {loopItems.map((t, i) => (
              <div key={i} className="w-[240px] flex-shrink-0">
                <TourCard {...t} />
              </div>
            ))}
          </div>
        </div>

        {/* Prev/Next */}
        <button
          onClick={() => go(-1)}
          className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow rounded-full w-9 h-9 items-center justify-center hover:bg-gray-50"
          aria-label="Prev"
        >
          ‹
        </button>
        <button
          onClick={() => go(1)}
          className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow rounded-full w-9 h-9 items-center justify-center hover:bg-gray-50"
          aria-label="Next"
        >
          ›
        </button>
      </div>
    </section>
  );
}
