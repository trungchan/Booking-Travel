import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Carousel, Grid } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import hero1 from '../assets/hero/hero1.jpg';
import hero2 from '../assets/hero/hero2.jpg';
import hero3 from '../assets/hero/hero3.jpg';
import hero4 from '../assets/hero/hero4.jpg';

// Nội dung từng ảnh trượt (giá lấy theo dữ liệu tour trong DB)
const SLIDES = [
  { img: hero2, alt: 'Gia đình đi dạo trên bãi biển lúc hoàng hôn', eyebrow: 'Booking Travels', title: 'Khám phá Việt Nam và thế giới cùng TRAVEL.', text: 'Tour trọn gói trong nước và quốc tế, giảm đến 40% cho các hành trình đang hot.', main: true },
  { img: hero1, alt: 'Nhóm bạn ngồi trên bãi biển lúc bình minh', eyebrow: 'Du lịch Nha Trang · -30%', title: 'Biển xanh Nha Trang', text: 'Vinwonders – Tháp Bà Ponagar – I Resort. Chỉ từ 6.999.999đ.', q: 'Nha Trang' },
  { img: hero3, alt: 'Nhóm bạn té nước trên biển', eyebrow: 'Du lịch Phú Quốc · -10%', title: 'Nghỉ dưỡng Phú Quốc', text: 'Combo Sunset Beach Resort & Spa 4 sao. Chỉ từ 6.299.999đ.', q: 'Phú Quốc' },
  { img: hero4, alt: 'Nhóm bạn picnic trên bãi cát', eyebrow: 'Du lịch Đà Nẵng · -40%', title: 'Đà Nẵng – Hội An', text: 'Bà Nà – Hội An – Rừng dừa Bảy Mẫu. Chỉ từ 5.399.999đ.', q: 'Đà Nẵng' },
];

const arrowStyle = { position: 'absolute', top: '42%', zIndex: 2, width: 52, height: 52, background: 'rgba(255,255,255,.92)', border: 0, boxShadow: '0 6px 18px rgba(0,0,0,.2)' };

const useReducedMotion = () => {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduce, setReduce] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduce;
};

export default function HeroCarousel() {
  const ref = useRef(null);
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
  const reduceMotion = useReducedMotion();
  const height = screens.md ? 560 : 400;

  return (
    <section aria-roledescription="carousel" aria-label="Tour nổi bật" style={{ position: 'relative', background: '#0E2A47' }}>
      <Carousel className="hero-carousel" ref={ref} autoplay={!reduceMotion} autoplaySpeed={5000} effect="fade" speed={reduceMotion ? 0 : 800} dotPosition="bottom" style={{ height }}>
        {SLIDES.map((s, i) => (
          <div key={s.title}>
            <div style={{ position: 'relative', height }} aria-roledescription="slide" aria-label={`${i + 1} / ${SLIDES.length}`}>
              <img src={s.img} alt={s.alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,20,40,.55)' }} />
              <div className="container" style={{ position: 'relative', paddingTop: screens.md ? 110 : 56, paddingLeft: screens.md ? 96 : 20, paddingRight: screens.md ? 96 : 20, color: '#fff' }}>
                <p style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase' }}>{s.eyebrow}</p>
                {s.main
                  ? <h1 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 56px)', lineHeight: 1.15, fontWeight: 800, maxWidth: 760, color: '#fff' }}>{s.title}</h1>
                  : <h2 style={{ margin: 0, fontSize: 'clamp(30px, 5vw, 56px)', lineHeight: 1.15, fontWeight: 800, maxWidth: 760, color: '#fff' }}>{s.title}</h2>}
                <p style={{ margin: '20px 0 0', fontSize: screens.md ? 19 : 16, lineHeight: 1.6, maxWidth: 620, color: '#E8EEF6' }}>{s.text}</p>
                {s.q && (
                  <Button size="large" onClick={() => navigate(`/search?q=${encodeURIComponent(s.q)}`)} style={{ marginTop: 24, background: '#C2410C', borderColor: '#C2410C', color: '#fff', fontWeight: 700 }}>
                    Xem tour
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </Carousel>
      {screens.md && (
        <>
          <Button shape="circle" aria-label="Ảnh trước" icon={<LeftOutlined />} onClick={() => ref.current?.prev()} style={{ ...arrowStyle, left: 24 }} />
          <Button shape="circle" aria-label="Ảnh tiếp theo" icon={<RightOutlined />} onClick={() => ref.current?.next()} style={{ ...arrowStyle, right: 24 }} />
        </>
      )}
    </section>
  );
}
