import { App, Form, InputNumber, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getErrorMessage } from '../../api/Api';
import { getListToursAPI } from '../../api/ToursAPI';
import { createBooking, fetchUsers, updateBooking } from '../../redux/actions';
import { BOOKING_STATUS } from '../../utils/format';

// Thêm booking (chọn khách + tour) hoặc sửa số khách / trạng thái
export default function BookingFormModal({ open, booking, onClose, onSaved }) {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const users = useSelector((s) => s.users.list);
  const [tours, setTours] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (booking) form.setFieldsValue({ guest: booking.guest, status: booking.status });
    else {
      if (!users.length) dispatch(fetchUsers());
      getListToursAPI({ page: 1, size: 200 }).then((r) => setTours(r.content || [])).catch(() => setTours([]));
    }
  }, [open, booking]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFinish = async (v) => {
    setSaving(true);
    try {
      if (booking) await dispatch(updateBooking({ id: booking.id, guest: v.guest, status: v.status, bookingDate: booking.bookingDate }));
      else await dispatch(createBooking({ ...v, bookingDate: dayjs().format('YYYY-MM-DD') }));
      message.success(booking ? 'Đã cập nhật booking' : 'Đã thêm booking');
      onSaved();
    } catch (e) {
      message.error(getErrorMessage(e, 'Lưu booking không thành công'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={booking ? `Sửa booking #${booking.id}` : 'Thêm booking'} okText="Lưu" cancelText="Huỷ"
      onCancel={onClose} onOk={() => form.submit()} confirmLoading={saving} destroyOnHidden>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ guest: 1, status: 0 }}>
        {!booking && (
          <>
            <Form.Item name="userId" label="Khách hàng" rules={[{ required: true, message: 'Chọn khách hàng' }]}>
              <Select showSearch optionFilterProp="label" options={users.map((u) => ({ value: u.id, label: `${u.userName} – ${u.email}` }))} />
            </Form.Item>
            <Form.Item name="toursId" label="Tour" rules={[{ required: true, message: 'Chọn tour' }]}>
              <Select showSearch optionFilterProp="label" options={tours.map((t) => ({ value: t.id, label: t.tourName }))} />
            </Form.Item>
          </>
        )}
        <Form.Item name="guest" label="Số khách" rules={[{ required: true }]}><InputNumber min={1} max={50} style={{ width: '100%' }} /></Form.Item>
        <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
          <Select options={Object.entries(BOOKING_STATUS).map(([value, s]) => ({ value: Number(value), label: s.label }))} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
