import { StarFilled } from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme';
import { formatVND } from '../utils/format';
import TourImage from './TourImage';

const badge = { position: 'absolute', top: 12, right: 12, background: colors.sale, color: '#fff', borderRadius: 6, padding: '4px 8px', fontSize: 13, fontWeight: 700 };
const rating = { position: 'absolute', top: 12, left: 12, background: '#fff', borderRadius: 999, padding: '4px 10px', fontSize: 13, fontWeight: 700, display: 'flex', gap: 4, alignItems: 'center' };

// variant "large": tour hot (có mô tả + nút Đặt ngay) | "compact": lưới 4 cột
export default function TourCard({ tour, variant = 'compact', onBook }) {
  const navigate = useNavigate();
  const large = variant === 'large';
  const book = () => (onBook ? onBook(tour) : navigate(`/booking/${tour.id}`));

  return (
    <article className="tour-card" style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ position: 'relative' }}>
        <TourImage src={tour.imageUrl} alt={`Ảnh ${tour.destinationsName || tour.tourName}`} height={large ? 220 : 170} />
        <span style={rating} aria-label={`Đánh giá ${Number(tour.ratting).toFixed(1)} sao`}><StarFilled style={{ color: colors.star }} aria-hidden />{Number(tour.ratting).toFixed(1)}</span>
        {tour.discount > 0 && <span style={badge}>-{tour.discount}%</span>}
      </div>
      <div style={{ padding: large ? 18 : 16, display: 'flex', flexDirection: 'column', gap: large ? 8 : 4, flexGrow: 1 }}>
        {large && <p style={{ margin: 0, fontSize: 13, color: colors.textSecondary }}>{tour.departuresName} → {tour.destinationsName}</p>}
        <h3 style={{ margin: 0, fontSize: large ? 19 : 17, fontWeight: 700 }}>{tour.tourName}</h3>
        {large
          ? <p className="clamp-2" style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: colors.textSecondary }}>{tour.description}</p>
          : <p title={`${tour.departuresName} → ${tour.destinationsName}`} style={{ margin: '0 0 8px', fontSize: 13, color: colors.textSecondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tour.departuresName} → {tour.destinationsName}</p>}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: large ? 12 : 0 }}>
          <div>
            {tour.discount > 0 && <p className="price-old">{formatVND(tour.price)}</p>}
            <p className="price-sale" style={{ fontSize: large ? 22 : 19 }}>{formatVND(tour.priceSale)}</p>
          </div>
          <Button type="primary" onClick={book} style={{ fontWeight: 600 }} size={large ? 'middle' : 'small'} aria-label={`Đặt ${tour.tourName}`}>
            Đặt ngay
          </Button>
        </div>
      </div>
    </article>
  );
}
