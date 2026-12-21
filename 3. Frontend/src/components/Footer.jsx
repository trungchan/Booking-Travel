import { Link } from 'react-router-dom';
import { colors } from '../theme';

const col = { display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 };
const title = { margin: '0 0 4px', color: '#fff', fontWeight: 700 };
const link = { color: '#C9D5E3' };

export default function Footer() {
  return (
    <footer id="footer" style={{ background: colors.navy, color: '#C9D5E3' }}>
      <div className="container" style={{ padding: '56px 24px 32px', display: 'flex', flexWrap: 'wrap', gap: 40 }}>
        <div style={{ flex: '2 1 280px' }}>
          <p style={{ margin: '0 0 12px', color: '#fff', fontWeight: 800, fontSize: 20 }}>TRAVEL.</p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, maxWidth: 340 }}>
            Booking Travels – chuyên cung cấp dịch vụ tour giá rẻ với nhiều ưu đãi hấp dẫn.
          </p>
        </div>
        <div style={{ ...col, flex: '1 1 160px' }}>
          <p style={title}>Du lịch trong nước</p>
          {['Nha Trang', 'Đà Nẵng', 'Phú Quốc', 'Hạ Long'].map((d) => (
            <Link key={d} to={`/search?q=${encodeURIComponent(d)}`} style={link}>{d}</Link>
          ))}
        </div>
        <div style={{ ...col, flex: '1 1 160px' }}>
          <p style={title}>Du lịch nước ngoài</p>
          {['Hàn Quốc', 'Thái Lan', 'Trung Quốc', 'Nhật Bản'].map((d) => (
            <Link key={d} to={`/search?q=${encodeURIComponent(d)}`} style={link}>{d}</Link>
          ))}
        </div>
        <div style={{ ...col, flex: '1 1 220px' }}>
          <p style={title}>Liên hệ</p>
          <span>188 Hai Bà Trưng, TP Hà Nội</span>
          <span>bookingtravel.com</span>
          <span>Tel: 088.888.888</span>
          <span>Tổng đài: 1900 8888</span>
        </div>
      </div>
      <div style={{ borderTop: '1px solid #23415F', textAlign: 'center', padding: 18, fontSize: 13 }}>
        © {new Date().getFullYear()} Booking Travels
      </div>
    </footer>
  );
}
