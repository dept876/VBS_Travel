// client/src/components/Footer.jsx
// Footer.jsx - Component chân trang chính của ứng dụng
// Hiển thị thông tin liên hệ, navigation links, social media và copyright

// =====================
// Component Icon - Wrapper cho các icon mạng xã hội
// props:
// - children: SVG icon được truyền vào
// =====================
export default function Footer() {
  // Lấy năm hiện tại cho copyright
  const year = new Date().getFullYear();

  // Component con Icon - tạo wrapper thống nhất cho các icon
  const Icon = ({ children }) => (
    <span className="inline-flex p-2 rounded hover:bg-gray-200">{children}</span>
  );

  return (
    <footer className="bg-gray-100 text-gray-700 mt-12" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Grid chia 4 cột chứa các section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Cột 1: Thông tin thương hiệu và Social Media */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">VBS Travel</h3>
            <p className="mt-2 text-sm">
              Đồng hành cùng bạn khám phá những hành trình tuyệt vời.
            </p>
            <div className="flex items-center gap-2 mt-4">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook của VBS Travel"
              >
                <Icon>
                  {/* Facebook SVG */}
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                    <path d="M22 12.06C22 6.56 17.52 2 12 2S2 6.56 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.41c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.25.2 2.25.2v2.48h-1.27c-1.25 0-1.64.78-1.64 1.58v1.9h2.79l-.45 2.9h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z"/>
                  </svg>
                </Icon>
              </a>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube của VBS Travel"
              >
                <Icon>
                  {/* YouTube SVG */}
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.6 3.5 12 3.5 12 3.5s-7.6 0-9.4.6A3 3 0 0 0 .5 6.2C0 8 0 12 0 12s0 4 .5 5.8a3 3 0 0 0 2.1 2.1c1.8.6 9.4.6 9.4.6s7.6 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 16 24 12 24 12s0-4-.5-5.8zM9.6 15.5v-7l6.4 3.5-6.4 3.5z"/>
                  </svg>
                </Icon>
              </a>
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok của VBS Travel"
              >
                <Icon>
                  {/* TikTok SVG (đơn giản) */}
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                    <path d="M16 3a6 6 0 0 0 4 2V8a8 8 0 0 1-4-1.2V15a6 6 0 1 1-6-6c.35 0 .69.03 1 .1V12a3 3 0 1 0 3 3V3h2z"/>
                  </svg>
                </Icon>
              </a>
            </div>
          </div>

          {/* Cột 2: Links khám phá tour */}
          <div>
            <h4 className="text-base font-semibold text-gray-900">Khám phá</h4>
            <ul className="mt-3 space-y-2">
              <li><a href="/tours" className="hover:text-orange-600">Tất cả tour</a></li>
              <li><a href="/tours/nha-trang" className="hover:text-orange-600">Tour Nha Trang</a></li>
              <li><a href="/tours/da-nang" className="hover:text-orange-600">Tour Đà Nẵng</a></li>
              <li><a href="/tours/ha-long" className="hover:text-orange-600">Tour Hạ Long</a></li>
            </ul>
          </div>

          {/* Cột 3: Links dịch vụ */}
          <div>
            <h4 className="text-base font-semibold text-gray-900">Dịch vụ</h4>
            <ul className="mt-3 space-y-2">
              <li><a href="/services/tours" className="hover:text-orange-600">Đặt tour</a></li>
              <li><a href="/services/flights" className="hover:text-orange-600">Đặt vé máy bay</a></li>
              <li><a href="/services/hotels" className="hover:text-orange-600">Đặt khách sạn</a></li>
            </ul>
          </div>

          {/* Cột 4: Thông tin liên hệ */}
          <div>
            <h4 className="text-base font-semibold text-gray-900">Liên hệ</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Điện thoại: <a href="tel:+84901234567" className="hover:text-orange-600">+84 90 123 4567</a></li>
              <li>Email: <a href="mailto:hello@vbstravel.vn" className="hover:text-orange-600">hello@vbstravel.vn</a></li>
              <li>Địa chỉ: HA11 - VinHome Oceans Park 1</li>
            </ul>
          </div>
        </div>

        {/* Footer bottom: Copyright và links phụ */}
        <div className="border-t mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-sm">
          {/* Copyright text */}
          <p>© {year} VBS Travel. All rights reserved.</p>
          
          {/* Links điều khoản và chính sách */}
          <div className="mt-3 md:mt-0 space-x-4">
            <a href="/privacy" className="hover:text-orange-600">Chính sách bảo mật</a>
            <a href="/terms" className="hover:text-orange-600">Điều khoản sử dụng</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
