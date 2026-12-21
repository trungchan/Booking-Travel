import { PictureOutlined } from '@ant-design/icons';
import { useState } from 'react';

// Ảnh tour, có ô thay thế khi thiếu ảnh hoặc ảnh lỗi
export default function TourImage({ src, alt, height, style }) {
  const [failed, setFailed] = useState(false);
  const box = { width: '100%', height, display: 'block', objectFit: 'cover', ...style };
  if (!src || failed) {
    return (
      <div style={{ ...box, background: '#DCE6F2', color: '#5B6B80', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 14 }}>
        <PictureOutlined style={{ fontSize: 26 }} aria-hidden />
        {alt}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" style={box} onError={() => setFailed(true)} />;
}
