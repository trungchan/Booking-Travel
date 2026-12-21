import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import HeroCarousel from '../components/HeroCarousel';
import SearchBox from '../components/SearchBox';
import SectionHeader from '../components/SectionHeader';
import TourGrid from '../components/TourGrid';
import { fetchTours } from '../redux/actions';

export default function HomePage() {
  const dispatch = useDispatch();
  const { content, loading, error } = useSelector((s) => s.tours);
  const load = () => dispatch(fetchTours({ page: 1, size: 100 }));

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { hot, domestic, foreign } = useMemo(() => {
    const list = content || [];
    return {
      hot: [...list].sort((a, b) => b.ratting - a.ratting || b.discount - a.discount).slice(0, 3),
      domestic: list.filter((t) => t.status === 'Domestic').slice(0, 4),
      foreign: list.filter((t) => t.status === 'Foreign').slice(0, 4),
    };
  }, [content]);

  const state = { loading, error, onRetry: load };

  return (
    <>
      <HeroCarousel />
      <div className="container" style={{ marginTop: -96, position: 'relative', zIndex: 5 }}>
        <SearchBox />
      </div>
      <div className="container" style={{ padding: '64px 24px 80px', display: 'flex', flexDirection: 'column', gap: 72 }}>
        <section>
          <SectionHeader eyebrow="Được đánh giá cao nhất" title="Tour đang hot" moreLink="/search?sort=ratting,desc" />
          <TourGrid tours={hot} variant="large" cols={3} skeletons={3} {...state} />
        </section>
        <section>
          <SectionHeader eyebrow="Khám phá lịch sử – văn hóa – con người Việt Nam" title="Tour trong nước" moreLink="/search?type=Domestic" />
          <TourGrid tours={domestic} {...state} />
        </section>
        <section>
          <SectionHeader eyebrow="Khám phá lịch sử – văn hóa thế giới" title="Tour nước ngoài" moreLink="/search?type=Foreign" />
          <TourGrid tours={foreign} {...state} />
        </section>
      </div>
    </>
  );
}
