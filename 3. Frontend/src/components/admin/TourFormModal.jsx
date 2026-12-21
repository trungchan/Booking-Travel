import { App, Col, DatePicker, Form, Input, InputNumber, Modal, Row, Select } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getErrorMessage } from '../../api/Api';
import { createTour, updateTour } from '../../redux/actions';

// Thêm / sửa tour. Field gửi lên đúng theo ToursFormForCreateOrUpdating của BE.
export default function TourFormModal({ open, tour, onClose, onSaved }) {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const { departures, destinations } = useSelector((s) => s.locations);
  const [saving, setSaving] = useState(false);
  const status = Form.useWatch('status', form);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (tour) {
      form.setFieldsValue({
        name: tour.tourName, imageUrl: tour.imageUrl, status: tour.status, description: tour.description,
        price: tour.price, discount: tour.discount, ratting: tour.ratting,
        // DTO chỉ có tên → tìm lại id theo tên
        departuresId: departures.find((d) => d.name === tour.departuresName)?.id,
        destinationsId: destinations.find((d) => d.name === tour.destinationsName)?.id,
        dates: [tour.arrival ? dayjs(tour.arrival) : null, tour.leaving ? dayjs(tour.leaving) : null],
      });
    }
  }, [open, tour]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFinish = async ({ dates, ...v }) => {
    const body = {
      ...v, id: tour?.id,
      arrival: dates?.[0]?.format('YYYY-MM-DD'), leaving: dates?.[1]?.format('YYYY-MM-DD'),
    };
    setSaving(true);
    try {
      await dispatch(tour ? updateTour(body) : createTour(body));
      message.success(tour ? 'Đã cập nhật tour' : 'Đã thêm tour mới');
      onSaved();
    } catch (e) {
      message.error(getErrorMessage(e, 'Lưu tour không thành công'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={tour ? `Sửa tour: ${tour.tourName}` : 'Thêm tour mới'} okText={tour ? 'Lưu thay đổi' : 'Thêm tour'} cancelText="Huỷ"
      onCancel={onClose} onOk={() => form.submit()} confirmLoading={saving} width={720} destroyOnHidden>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ status: 'Domestic', discount: 0, ratting: 5 }} requiredMark>
        <Form.Item name="name" label="Tên tour" rules={[{ required: true, message: 'Nhập tên tour' }]}><Input placeholder="Du lịch Đà Lạt" /></Form.Item>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item name="status" label="Loại tour" rules={[{ required: true }]}>
              <Select onChange={() => form.setFieldValue('destinationsId', undefined)} options={[{ value: 'Domestic', label: 'Trong nước' }, { value: 'Foreign', label: 'Nước ngoài' }]} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="departuresId" label="Điểm đi" rules={[{ required: true, message: 'Chọn điểm đi' }]}>
              <Select showSearch optionFilterProp="label" options={departures.map((d) => ({ value: d.id, label: d.name }))} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="destinationsId" label="Điểm đến" rules={[{ required: true, message: 'Chọn điểm đến' }]}>
              <Select showSearch optionFilterProp="label" options={destinations.filter((d) => !status || d.status === status).map((d) => ({ value: d.id, label: d.name }))} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="price" label="Giá gốc (đ)" rules={[{ required: true, message: 'Nhập giá' }]}>
              <InputNumber min={0} step={100000} style={{ width: '100%' }} formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} parser={(v) => v.replace(/\./g, '')} />
            </Form.Item>
          </Col>
          <Col xs={12} sm={8}><Form.Item name="discount" label="Giảm giá (%)" rules={[{ required: true }]}><InputNumber min={0} max={90} style={{ width: '100%' }} /></Form.Item></Col>
          <Col xs={12} sm={8}><Form.Item name="ratting" label="Đánh giá" rules={[{ required: true }]}><InputNumber min={0} max={5} step={0.1} style={{ width: '100%' }} /></Form.Item></Col>
        </Row>
        <Form.Item name="dates" label="Ngày đi – Ngày về" rules={[{ required: true, message: 'Chọn ngày' }]}>
          <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder={['Ngày đi', 'Ngày về']} />
        </Form.Item>
        <Form.Item name="imageUrl" label="Link ảnh" rules={[{ type: 'url', message: 'Link không hợp lệ' }]}><Input placeholder="https://..." /></Form.Item>
        <Form.Item name="description" label="Lịch trình / mô tả" rules={[{ required: true, message: 'Nhập mô tả' }]}><Input.TextArea rows={3} /></Form.Item>
      </Form>
    </Modal>
  );
}
