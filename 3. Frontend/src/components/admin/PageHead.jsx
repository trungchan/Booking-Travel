import { colors } from '../../theme';

export default function PageHead({ title, sub, extra }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{title}</h1>
        {sub && <p style={{ margin: '4px 0 0', fontSize: 14, color: colors.textSecondary }}>{sub}</p>}
      </div>
      {extra}
    </div>
  );
}
