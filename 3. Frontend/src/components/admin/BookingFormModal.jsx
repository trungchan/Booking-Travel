import { App, Col, Form, Input, InputNumber, Modal, Row, Select } from 'antd';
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
    if (booking) form.setFieldsValue({ guest: booking.guest, children: booking.children || 0, status: booking.status, customerName: booking.customerName, customerPhone: booking.customerPhone });
    else {
      if (!users.length) dispatch(fetchUsers());
      getListToursAPI({ page: 1, size: 200 }).then((r) => setTours(r.content || [])).catch(() => setTours([]));
    }
  }, [open, booking]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFinish = async (v) => {
    setSaving(true);
    try {
      if (booking) await dispatch(updateBooking({ id: booking.id, ...v }));
      else await dispatch(createBooking(v));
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
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ guest: 1, children: 0, status: 0 }}>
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
        <Row gutter={12}>
          <Col span={12}><Form.Item name="guest" label="Tổng số khách" rules={[{ required: true }]}><InputNumber min={1} max={50} style={{ width: '100%' }} /></Form.Item></Col>
          <Col span={12}>
            <Form.Item name="children" label="Trong đó trẻ em" dependencies={['guest']}
              rules={[({ getFieldValue }) => ({ validator: (_, v) => ((v || 0) < getFieldValue('guest') ? Promise.resolve() : Promise.reject(new Error('Phải có ít nhất 1 người lớn'))) })]}>
              <InputNumber min={0} max={49} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={12}><Form.Item name="customerName" label="Tên khách liên hệ"><Input /></Form.Item></Col>
          <Col span={12}><Form.Item name="customerPhone" label="SĐT liên hệ" rules={[{ pattern: /^0\d{9,10}$/, message: 'SĐT không hợp lệ' }]}><Input /></Form.Item></Col>
        </Row>
        <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
          <Select options={Object.entries(BOOKING_STATUS).map(([value, s]) => ({ value: Number(value), label: s.label }))} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
