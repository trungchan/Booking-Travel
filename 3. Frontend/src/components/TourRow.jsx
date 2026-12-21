import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme';
import { formatDate, formatVND } from '../utils/format';
import TourImage from './TourImage';

// Card tour dạng ngang cho trang kết quả tìm kiếm
export default function TourRow({ tour }) {
  const navigate = useNavigate();
  return (
    <article className="tour-card" style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, overflow: 'hidden', display: 'flex', flexWrap: 'wrap' }}>
      <div style={{ flex: '1 1 260px', minHeight: 200, position: 'relative' }}>
        <TourImage src={tour.imageUrl} alt={`Ảnh ${tour.destinationsName || tour.tourName}`} height="100%" style={{ position: 'absolute', inset: 0 }} />
      </div>
      <div style={{ flex: '999 1 360px', padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, flexWrap: 'wrap' }}>
          <span style={{ background: '#FEF3C7', color: '#92400E', borderRadius: 6, padding: '3px 8px', fontWeight: 700 }}>★ {Number(tour.ratting).toFixed(1)}</span>
          {tour.discount > 0 && <span style={{ background: colors.sale, color: '#fff', borderRadius: 6, padding: '3px 8px', fontWeight: 700 }}>-{tour.discount}%</span>}
          <span style={{ color: colors.textSecondary }}>Khởi hành từ {tour.departuresName}</span>
        </div>
        <h3 style={{ margin: 0, fontSize: 21, fontWeight: 700 }}>{tour.tourName}</h3>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: colors.textSecondary }}>{tour.description}</p>
        <p style={{ margin: 0, fontSize: 14, color: '#334155' }}>Ngày đi {formatDate(tour.arrival)} · Ngày về {formatDate(tour.leaving)}</p>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 'auto', paddingTop: 8, flexWrap: 'wrap' }}>
          <div>
            {tour.discount > 0 && <p className="price-old">{formatVND(tour.price)}</p>}
            <p className="price-sale" style={{ fontSize: 24 }}>{formatVND(tour.priceSale)} <span style={{ fontSize: 13, fontWeight: 500, color: colors.textSecondary }}>/ khách</span></p>
          </div>
          <Button type="primary" size="large" style={{ fontWeight: 600 }} onClick={() => navigate(`/booking/${tour.id}`)}>Đặt tour</Button>
        </div>
      </div>
    </article>
  );
}
