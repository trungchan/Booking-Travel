import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { App, Button, Input, Popconfirm, Space, Table, Tag, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getErrorMessage } from '../../api/Api';
import BookingFormModal from '../../components/admin/BookingFormModal';
import PageHead from '../../components/admin/PageHead';
import { fetchBookings, removeBooking } from '../../redux/actions';
import { colors } from '../../theme';
import { BOOKING_STATUS, formatDate, formatVND, PAYMENT_METHOD } from '../../utils/format';

export default function AdminBookingsPage() {
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const { content, totalElements, loading, error } = useSelector((s) => s.bookings);
  const [q, setQ] = useState({ page: 1, size: 8, search: '' });
  const [modal, setModal] = useState({ open: false, booking: null });

  const load = () => dispatch(fetchBookings(q));
  useEffect(() => { load(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (error) message.error(error); }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDelete = async (b) => {
    try {
      await dispatch(removeBooking(b.id));
      message.success(`Đã xoá booking #${b.id}`);
      load();
    } catch (e) {
      message.error(getErrorMessage(e, 'Xoá không thành công'));
    }
  };

  const columns = [
    { title: '#', dataIndex: 'id', width: 70 },
    {
      title: 'Khách hàng', key: 'customer',
      render: (_, b) => (
        <div>
          <div style={{ fontWeight: 600 }}>{b.customerName || b.userName}</div>
          <div style={{ fontSize: 13, color: colors.textSecondary }}>{b.customerPhone || '—'}{b.userName ? ` · @${b.userName}` : ''}</div>
        </div>
      ),
    },
    { title: 'Tour', dataIndex: 'toursName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: 'Số khách', key: 'guest', align: 'center', render: (_, b) => (b.children ? `${b.guest} (${b.children} trẻ em)` : b.guest) },
    { title: 'Thanh toán', dataIndex: 'paymentMethod', render: (v) => PAYMENT_METHOD[v] || '—', responsive: ['xl'] },
    { title: 'Ngày đặt', dataIndex: 'bookingDate', render: formatDate },
    { title: 'Tổng tiền', dataIndex: 'total_price', align: 'right', render: (v) => <span style={{ fontWeight: 700, color: colors.sale }}>{formatVND(v)}</span> },
    { title: 'Trạng thái', dataIndex: 'status', render: (s) => <Tag color={BOOKING_STATUS[s]?.color}>{BOOKING_STATUS[s]?.label ?? s}</Tag> },
    {
      title: 'Thao tác', key: 'actions', align: 'right', width: 120,
      render: (_, b) => (
        <Space>
          <Tooltip title="Sửa"><Button icon={<EditOutlined />} aria-label={`Sửa booking ${b.id}`} onClick={() => setModal({ open: true, booking: b })} /></Tooltip>
          <Popconfirm title={`Xoá booking #${b.id}?`} okText="Xoá" cancelText="Huỷ" okButtonProps={{ danger: true }} onConfirm={() => onDelete(b)}>
            <Tooltip title="Xoá"><Button danger icon={<DeleteOutlined />} aria-label={`Xoá booking ${b.id}`} /></Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHead title="Danh sách booking" sub={`${totalElements} booking`}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setModal({ open: true, booking: null })}>Thêm booking</Button>} />
      <div style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 16, marginBottom: 20 }}>
        <Input.Search allowClear placeholder="Tên tour, tên khách, SĐT, tài khoản..." onSearch={(v) => setQ((s) => ({ ...s, page: 1, search: v }))} style={{ maxWidth: 420 }} />
      </div>
      <Table rowKey="id" columns={columns} dataSource={content} loading={loading} scroll={{ x: 980 }}
        // Booking có field `children` (= số trẻ em); antd mặc định coi `children` là dòng con của bảng cây → đổi tên để không lỗi
        expandable={{ childrenColumnName: '__subRows' }}
        style={{ background: '#fff', borderRadius: 14, border: `1px solid ${colors.border}`, overflow: 'hidden' }}
        pagination={{ current: q.page, pageSize: q.size, total: totalElements, showTotal: (t, [a, b]) => `Hiển thị ${a}–${b} / ${t} booking`, onChange: (page, size) => setQ((s) => ({ ...s, page, size })) }} />
      <BookingFormModal open={modal.open} booking={modal.booking} onClose={() => setModal({ open: false, booking: null })}
        onSaved={() => { setModal({ open: false, booking: null }); load(); }} />
    </>
  );
}
