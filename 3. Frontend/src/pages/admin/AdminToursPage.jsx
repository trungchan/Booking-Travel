import { DeleteOutlined, EditOutlined, PlusOutlined, StarFilled } from '@ant-design/icons';
import { App, Button, Input, Popconfirm, Select, Space, Table, Tag, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getErrorMessage } from '../../api/Api';
import PageHead from '../../components/admin/PageHead';
import TourFormModal from '../../components/admin/TourFormModal';
import TourImage from '../../components/TourImage';
import { fetchTours, removeTour } from '../../redux/actions';
import { colors } from '../../theme';
import { formatDate, formatVND, TOUR_STATUS } from '../../utils/format';

const PRICE = { '': {}, under5: { maxPrice: 5000000 }, '5to30': { minPrice: 5000000, maxPrice: 30000000 }, over30: { minPrice: 30000000 } };

export default function AdminToursPage() {
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const { content, totalElements, loading, error } = useSelector((s) => s.tours);
  const [q, setQ] = useState({ page: 1, size: 8, search: '', findTour: '', price: '', minRatting: '' });
  const [modal, setModal] = useState({ open: false, tour: null });

  const load = () => dispatch(fetchTours({ page: q.page, size: q.size, sort: 'id,desc', search: q.search, findTour: q.findTour, minRatting: q.minRatting, ...PRICE[q.price] }));
  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (error) message.error(error); }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (changes) => setQ((s) => ({ ...s, page: 1, ...changes }));

  const onDelete = async (tour) => {
    try {
      await dispatch(removeTour(tour.id));
      message.success(`Đã xoá ${tour.tourName}`);
      load();
    } catch (e) {
      message.error(getErrorMessage(e, 'Xoá không thành công (tour có thể đang có booking).'));
    }
  };

  const columns = [
    {
      title: 'Tour', key: 'tour', width: '32%',
      render: (_, t) => (
        <Space size={12}>
          <TourImage src={t.imageUrl} alt="" height={44} style={{ width: 64, borderRadius: 6, fontSize: 0 }} />
          <div>
            <div style={{ fontWeight: 600 }}>{t.tourName}</div>
            <div style={{ fontSize: 13, color: colors.textSecondary }}>{t.departuresName} → {t.destinationsName}</div>
          </div>
        </Space>
      ),
    },
    { title: 'Loại', dataIndex: 'status', render: (s) => <Tag color={s === 'Domestic' ? 'blue' : 'orange'}>{TOUR_STATUS[s]}</Tag> },
    { title: 'Đánh giá', dataIndex: 'ratting', render: (r) => <span><StarFilled style={{ color: colors.star }} /> {Number(r).toFixed(1)}</span> },
    { title: 'Ngày đi', dataIndex: 'arrival', render: formatDate, responsive: ['xl'] },
    { title: 'Giá gốc', dataIndex: 'price', align: 'right', width: 140, render: (v) => <span style={{ color: colors.textSecondary }}>{formatVND(v)}</span>, responsive: ['lg'] },
    {
      title: 'Giá sale', key: 'sale', align: 'right',
      width: 150,
      render: (_, t) => <div><div style={{ fontWeight: 700, color: colors.sale, whiteSpace: 'nowrap' }}>{formatVND(t.priceSale)}</div><small style={{ color: colors.textSecondary }}>giảm {t.discount}%</small></div>,
    },
    {
      title: 'Thao tác', key: 'actions', align: 'right', width: 120,
      render: (_, t) => (
        <Space>
          <Tooltip title="Sửa"><Button icon={<EditOutlined />} aria-label={`Sửa ${t.tourName}`} onClick={() => setModal({ open: true, tour: t })} /></Tooltip>
          <Popconfirm title={`Xoá ${t.tourName}?`} description="Không thể hoàn tác." okText="Xoá" cancelText="Huỷ" okButtonProps={{ danger: true }} onConfirm={() => onDelete(t)}>
            <Tooltip title="Xoá"><Button danger icon={<DeleteOutlined />} aria-label={`Xoá ${t.tourName}`} /></Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHead title="Danh sách tour" sub={`${totalElements} tour`}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setModal({ open: true, tour: null })}>Thêm tour</Button>} />

      <div style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 16, display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <Input.Search allowClear placeholder="Tên tour, điểm đi, điểm đến..." onSearch={(v) => set({ search: v })} style={{ flex: '2 1 260px' }} />
        <Select value={q.findTour} onChange={(v) => set({ findTour: v })} style={{ flex: '1 1 150px' }}
          options={[{ value: '', label: 'Tất cả loại' }, { value: 'Domestic', label: 'Trong nước' }, { value: 'Foreign', label: 'Nước ngoài' }]} />
        <Select value={q.price} onChange={(v) => set({ price: v })} style={{ flex: '1 1 150px' }}
          options={[{ value: '', label: 'Mọi mức giá' }, { value: 'under5', label: 'Dưới 5 triệu' }, { value: '5to30', label: '5 – 30 triệu' }, { value: 'over30', label: 'Trên 30 triệu' }]} />
        <Select value={q.minRatting} onChange={(v) => set({ minRatting: v })} style={{ flex: '1 1 150px' }}
          options={[{ value: '', label: 'Mọi đánh giá' }, { value: '4.5', label: 'Từ 4.5 ★' }, { value: '4', label: 'Từ 4.0 ★' }]} />
        <Button onClick={() => setQ({ page: 1, size: 8, search: '', findTour: '', price: '', minRatting: '' })}>Đặt lại</Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={content} loading={loading} scroll={{ x: 900 }}
        style={{ background: '#fff', borderRadius: 14, border: `1px solid ${colors.border}`, overflow: 'hidden' }}
        pagination={{ current: q.page, pageSize: q.size, total: totalElements, showTotal: (t, [a, b]) => `Hiển thị ${a}–${b} / ${t} tour`, onChange: (page, size) => setQ((s) => ({ ...s, page, size })) }} />

      <TourFormModal open={modal.open} tour={modal.tour} onClose={() => setModal({ open: false, tour: null })}
        onSaved={() => { setModal({ open: false, tour: null }); load(); }} />
    </>
  );
}
