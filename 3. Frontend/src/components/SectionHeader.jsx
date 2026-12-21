import { Link } from 'react-router-dom';

export default function SectionHeader({ eyebrow, title, moreLink }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 style={{ margin: 0, fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800 }}>{title}</h2>
      </div>
      {moreLink && <Link to={moreLink} style={{ fontWeight: 600, fontSize: 15 }}>Xem tất cả →</Link>}
    </div>
  );
}
