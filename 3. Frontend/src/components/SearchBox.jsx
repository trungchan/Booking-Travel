import { SearchOutlined } from '@ant-design/icons';
import { Button, Col, DatePicker, Form, Row, Segmented, Select } from 'antd';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme';

// Ô tìm kiếm ở trang chủ → chuyển sang trang /search với tham số trên URL
export default function SearchBox() {
  const navigate = useNavigate();
  const { departures, destinations } = useSelector((s) => s.locations);
  const [type, setType] = useState('Domestic');
  const [form] = Form.useForm();

  const destOptions = useMemo(
    () => destinations.filter((d) => !d.status || d.status === type).map((d) => ({ value: d.name, label: d.name })),
    [destinations, type],
  );

  const onFinish = (v) => {
    const params = new URLSearchParams({ type });
    if (v.departure) params.set('dep', v.departure);
    if (v.destination) params.set('dest', v.destination);
    if (v.from) params.set('from', v.from.format('YYYY-MM-DD'));
    if (v.to) params.set('to', v.to.format('YYYY-MM-DD'));
    navigate(`/search?${params}`);
  };

  return (
    <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 16px 40px rgba(15,30,51,.14)', padding: '20px 24px 24px' }}>
      <Segmented
        value={type}
        onChange={(v) => { setType(v); form.setFieldValue('destination', undefined); }}
        options={[{ label: 'Du lịch trong nước', value: 'Domestic' }, { label: 'Du lịch nước ngoài', value: 'Foreign' }]}
        style={{ marginBottom: 16 }}
      />
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Row gutter={[12, 0]} align="bottom">
          <Col xs={24} sm={12} lg={5}>
            <Form.Item name="departure" label="Điểm đi" style={{ marginBottom: 12 }}>
              <Select allowClear placeholder="Chọn điểm đi" options={departures.map((d) => ({ value: d.name, label: d.name }))} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Form.Item name="destination" label="Điểm đến" style={{ marginBottom: 12 }}>
              <Select allowClear showSearch placeholder="Tất cả điểm đến" options={destOptions} />
            </Form.Item>
          </Col>
          <Col xs={12} lg={5}>
            <Form.Item name="from" label="Ngày đi" style={{ marginBottom: 12 }}>
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Chọn ngày" />
            </Form.Item>
          </Col>
          <Col xs={12} lg={5}>
            <Form.Item name="to" label="Ngày về" style={{ marginBottom: 12 }}>
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Chọn ngày" />
            </Form.Item>
          </Col>
          <Col xs={24} lg={4}>
            <Form.Item style={{ marginBottom: 12 }}>
              <Button htmlType="submit" size="large" block icon={<SearchOutlined />} style={{ background: colors.sale, borderColor: colors.sale, color: '#fff', fontWeight: 700 }}>
                Tìm tour
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
