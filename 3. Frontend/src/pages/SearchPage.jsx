import { FilterOutlined } from '@ant-design/icons';
import { Alert, Breadcrumb, Button, Col, DatePicker, Drawer, Empty, Form, Grid, Pagination, Radio, Row, Segmented, Select, Skeleton, Tag } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import TourRow from '../components/TourRow';
import { fetchTours } from '../redux/actions';
import { colors } from '../theme';
import { TOUR_STATUS } from '../utils/format';

const PAGE_SIZE = 5;
const PRICE = {
  under5: { label: 'Dưới 5 triệu', maxPrice: 5000000 },
  '5to10': { label: '5 – 10 triệu', minPrice: 5000000, maxPrice: 10000000 },
  '10to30': { label: '10 – 30 triệu', minPrice: 10000000, maxPrice: 30000000 },
  over30: { label: 'Trên 30 triệu', minPrice: 30000000 },
};
const SORTS = [
  { value: 'discount,desc', label: 'Giảm giá nhiều nhất' },
  { value: 'priceSale,asc', label: 'Giá thấp → cao' },
  { value: 'priceSale,desc', label: 'Giá cao → thấp' },
  { value: 'ratting,desc', label: 'Đánh giá cao nhất' },
];

export default function SearchPage() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { content, totalElements, loading, error } = useSelector((s) => s.tours);
  const { departures, destinations } = useSelector((s) => s.locations);
  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();
  const [filterOpen, setFilterOpen] = useState(false);
  const p = Object.fromEntries(params);
  const page = Number(p.page) || 1;

  const query = useMemo(() => ({
    page, size: PAGE_SIZE, sort: p.sort,
    search: p.q, findTour: p.type, departureName: p.dep, searchDestination: p.dest,
    arrivalFrom: p.from, leavingTo: p.to, minRatting: p.rating,
    ...(PRICE[p.price] ? { minPrice: PRICE[p.price].minPrice, maxPrice: PRICE[p.price].maxPrice } : {}),
  }), [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = () => dispatch(fetchTours(query));
  useEffect(() => { load(); }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  // Đồng bộ form theo URL (khi bấm link từ header/footer)
  useEffect(() => {
    form.setFieldsValue({
      type: p.type || '', dep: p.dep, dest: p.dest, price: p.price || '', rating: p.rating || '',
      from: p.from ? dayjs(p.from) : undefined, to: p.to ? dayjs(p.to) : undefined,
    });
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (changes) => {
    const next = { ...p, ...changes, page: changes.page ?? undefined };
    Object.keys(next).forEach((k) => (next[k] === undefined || next[k] === '' || next[k] === null) && delete next[k]);
    setParams(next);
  };

  const onApply = (v) => { setFilterOpen(false); update({
    type: v.type, dep: v.dep, dest: v.dest, price: v.price, rating: v.rating,
    from: v.from?.format('YYYY-MM-DD'), to: v.to?.format('YYYY-MM-DD'),
  }); };

  const title = p.q ? `Kết quả cho “${p.q}”` : p.type ? `Tour ${TOUR_STATUS[p.type].toLowerCase()}` : 'Tất cả tour';
  const chips = [
    p.type && ['type', TOUR_STATUS[p.type]], p.dep && ['dep', `Từ ${p.dep}`], p.dest && ['dest', p.dest],
    p.from && ['from', `Đi từ ${dayjs(p.from).format('DD/MM')}`], p.to && ['to', `Về trước ${dayjs(p.to).format('DD/MM')}`],
    PRICE[p.price] && ['price', PRICE[p.price].label], p.rating && ['rating', `Từ ${p.rating} ★`], p.q && ['q', `“${p.q}”`],
  ].filter(Boolean);

  const destOptions = destinations.filter((d) => !form.getFieldValue('type') || d.status === form.getFieldValue('type'));

  const filterPanel = (
          <aside style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 20 }}>
            <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 700 }}><FilterOutlined /> Bộ lọc</h2>
            <Form form={form} layout="vertical" onFinish={onApply}>
              <Form.Item name="type" label="Loại tour">
                <Segmented block onChange={() => form.setFieldValue('dest', undefined)}
                  options={[{ label: 'Tất cả', value: '' }, { label: 'Trong nước', value: 'Domestic' }, { label: 'Nước ngoài', value: 'Foreign' }]} />
              </Form.Item>
              <Form.Item name="dep" label="Điểm đi">
                <Select allowClear placeholder="Tất cả" options={departures.map((d) => ({ value: d.name, label: d.name }))} />
              </Form.Item>
              <Form.Item name="dest" label="Điểm đến" dependencies={['type']}>
                <Select allowClear showSearch placeholder="Tất cả" options={destOptions.map((d) => ({ value: d.name, label: d.name }))} />
              </Form.Item>
              <Row gutter={10}>
                <Col span={12}><Form.Item name="from" label="Ngày đi"><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Từ ngày" /></Form.Item></Col>
                <Col span={12}><Form.Item name="to" label="Ngày về"><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Trước ngày" /></Form.Item></Col>
              </Row>
              <Form.Item name="price" label="Khoảng giá">
                <Radio.Group style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  options={[{ label: 'Tất cả', value: '' }, ...Object.entries(PRICE).map(([value, x]) => ({ value, label: x.label }))]} />
              </Form.Item>
              <Form.Item name="rating" label="Đánh giá">
                <Radio.Group style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  options={[{ label: 'Tất cả', value: '' }, { label: 'Từ 4.5 ★', value: '4.5' }, { label: 'Từ 4.0 ★', value: '4' }]} />
              </Form.Item>
              <div style={{ display: 'flex', gap: 10 }}>
                <Button block onClick={() => setParams(p.q ? { q: p.q } : {})}>Xoá lọc</Button>
                <Button block htmlType="submit" style={{ background: colors.sale, borderColor: colors.sale, color: '#fff', fontWeight: 700 }}>Áp dụng</Button>
              </div>
            </Form>
          </aside>
  );

  return (
    <div className="container" style={{ padding: '32px 24px 80px' }}>
      <Breadcrumb items={[{ title: <Link to="/">Trang chủ</Link> }, { title }]} style={{ marginBottom: 6 }} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800 }}>
          {title} <span style={{ fontSize: 18, fontWeight: 500, color: colors.textSecondary }}>· {loading ? '…' : totalElements} kết quả</span>
        </h1>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: colors.textSecondary }}>
          Sắp xếp
          <Select value={p.sort} placeholder="Mặc định" allowClear options={SORTS} style={{ width: 210 }} onChange={(v) => update({ sort: v })} />
        </label>
      </div>

      <Row gutter={[20, 20]} align="top">
        <Col xs={24} md={8} lg={6}>
          {screens.md ? filterPanel : (
            <>
              <Button block size="large" icon={<FilterOutlined />} onClick={() => setFilterOpen(true)}>Bộ lọc{chips.length ? ` (${chips.length})` : ''}</Button>
              <Drawer title="Bộ lọc" placement="bottom" height="85%" open={filterOpen} onClose={() => setFilterOpen(false)} forceRender>{filterPanel}</Drawer>
            </>
          )}
        </Col>

        <Col xs={24} md={16} lg={18}>
          {chips.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {chips.map(([key, label]) => (
                <Tag key={key} closable color="blue" onClose={() => update({ [key]: undefined })} style={{ padding: '4px 10px', fontSize: 13, borderRadius: 999 }}>{label}</Tag>
              ))}
            </div>
          )}
          {error && <Alert type="error" showIcon message="Không tải được danh sách tour" description={error} action={<Button onClick={load}>Thử lại</Button>} />}
          {!error && loading && <Skeleton active paragraph={{ rows: 6 }} />}
          {!error && !loading && content.length === 0 && (
            <Empty description="Không có tour phù hợp. Thử bỏ bớt bộ lọc nhé." style={{ padding: 48, background: '#fff', borderRadius: 14 }}>
              <Button onClick={() => setParams({})}>Xem tất cả tour</Button>
            </Empty>
          )}
          {!error && !loading && content.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {content.map((t) => <TourRow key={t.id} tour={t} />)}
              <Pagination align="center" current={page} pageSize={PAGE_SIZE} total={totalElements} onChange={(n) => update({ page: String(n) })} showSizeChanger={false} style={{ marginTop: 8 }} />
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
}
