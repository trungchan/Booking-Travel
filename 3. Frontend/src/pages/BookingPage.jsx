import { Alert, App, Button, Col, Form, Input, InputNumber, Radio, Result, Row, Skeleton, Steps } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/Api';
import TourImage from '../components/TourImage';
import { createBooking, fetchTourDetail } from '../redux/actions';
import { colors } from '../theme';
import { setCartTourId } from '../utils/cart';
import { formatDate, formatVND } from '../utils/format';

const card = { background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 24 };
const PAYMENTS = [
  { value: 'BANK', title: 'Chuyển khoản', desc: 'Qua tài khoản ngân hàng' },
  { value: 'OFFICE', title: 'Trực tiếp', desc: 'Tại văn phòng TRAVEL.' },
  { value: 'ONLINE', title: 'Online', desc: 'Thẻ ATM / Visa' },
];

function GuestStepper({ label, hint, value, onChange, min }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '14px 0' }}>
      <div>
        <p style={{ margin: 0, fontWeight: 600 }}>{label}</p>
        <p style={{ margin: '2px 0 0', fontSize: 13, color: colors.textSecondary }}>{hint}</p>
      </div>
      <InputNumber aria-label={label} min={min} max={20} value={value} onChange={(v) => onChange(v ?? min)} controls style={{ width: 120 }} size="large" />
    </div>
  );
}

export default function BookingPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const auth = useSelector((s) => s.auth);
  const { data: tour, loading, error } = useSelector((s) => s.tourDetail);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    dispatch(fetchTourDetail(id));
    setCartTourId(id);
  }, [dispatch, id]);

  // guest = tổng số khách; trẻ em tạm tính cùng giá người lớn
  const guest = adults + children;
  const total = tour ? guest * tour.priceSale : 0;

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      // BE lấy người đặt từ token; thông tin liên hệ lưu kèm booking
      await dispatch(createBooking({
        ...values, guest, children, toursId: Number(id), userId: Number(auth.id),
      }));
      setDone(true);
      window.scrollTo(0, 0);
    } catch (e) {
      message.error(getErrorMessage(e, 'Đặt tour không thành công, vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container" style={{ padding: 40 }}><Skeleton active paragraph={{ rows: 10 }} /></div>;
  if (error || !tour) {
    return (
      <div className="container" style={{ padding: 40 }}>
        <Result status="404" title="Không tìm thấy tour" subTitle={error} extra={<Button type="primary" onClick={() => navigate('/search')}>Chọn tour khác</Button>} />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '32px 24px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800 }}>{done ? 'Đặt tour thành công' : 'Thông tin đặt tour'}</h1>
        <Steps size="small" current={done ? 2 : 0} style={{ maxWidth: 420 }} items={[{ title: 'Thông tin' }, { title: 'Thanh toán' }, { title: 'Hoàn tất' }]} />
      </div>

      {done ? (
        <div style={card}>
          <Result
            status="success"
            title={`Đã đặt ${tour.tourName} cho ${guest} khách`}
            subTitle={`Tổng tiền ${formatVND(total)}. Nhân viên TRAVEL. sẽ liên hệ xác nhận trong 24 giờ.`}
            extra={[
              <Button type="primary" key="home" onClick={() => navigate('/')}>Về trang chủ</Button>,
              <Button key="more" onClick={() => navigate('/search')}>Xem tour khác</Button>,
            ]}
          />
        </div>
      ) : (
        <Row gutter={[24, 24]} align="top">
          <Col xs={24} lg={15}>
            <Form form={form} layout="vertical" requiredMark onFinish={onSubmit} initialValues={{ paymentMethod: 'BANK' }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <section style={card}>
                <h2 style={{ margin: '0 0 18px', fontSize: 19, fontWeight: 700 }}>Người đặt</h2>
                <Row gutter={16}>
                  <Col xs={24} sm={12}><Form.Item name="customerName" label="Họ và tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}><Input placeholder="Nguyễn Văn A" autoComplete="name" /></Form.Item></Col>
                  <Col xs={24} sm={12}><Form.Item name="customerPhone" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }, { pattern: /^0\d{9,10}$/, message: 'Số điện thoại không hợp lệ' }]}><Input placeholder="09xx xxx xxx" autoComplete="tel" /></Form.Item></Col>
                  <Col xs={24} sm={12}><Form.Item name="customerEmail" label="Email" rules={[{ required: true, message: 'Vui lòng nhập email' }, { type: 'email', message: 'Email không hợp lệ' }]}><Input placeholder="ban@email.com" autoComplete="email" /></Form.Item></Col>
                  <Col xs={24} sm={12}><Form.Item name="customerAddress" label="Địa chỉ"><Input placeholder="Số nhà, quận, thành phố" autoComplete="street-address" /></Form.Item></Col>
                </Row>
              </section>

              <section style={card}>
                <h2 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 700 }}>Số khách</h2>
                <GuestStepper label="Người lớn" hint="Từ 12 tuổi" value={adults} onChange={setAdults} min={1} />
                <div style={{ borderTop: '1px solid #EEF2F6' }} />
                <GuestStepper label="Trẻ em" hint="Dưới 12 tuổi" value={children} onChange={setChildren} min={0} />
              </section>

              <section style={card}>
                <h2 style={{ margin: '0 0 18px', fontSize: 19, fontWeight: 700 }}>Phương thức thanh toán</h2>
                <Form.Item name="paymentMethod" style={{ marginBottom: 16 }}>
                  <Radio.Group style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, width: '100%' }}>
                    {PAYMENTS.map((pm) => (
                      <Radio key={pm.value} value={pm.value} style={{ border: `1px solid ${colors.borderInput}`, borderRadius: 12, padding: 16, margin: 0 }}>
                        <b style={{ display: 'block' }}>{pm.title}</b>
                        <span style={{ color: colors.textSecondary, fontSize: 13 }}>{pm.desc}</span>
                      </Radio>
                    ))}
                  </Radio.Group>
                </Form.Item>
                <Form.Item name="note" label="Ghi chú" style={{ marginBottom: 0 }}>
                  <Input.TextArea rows={3} placeholder="Yêu cầu đặc biệt (nếu có)" />
                </Form.Item>
              </section>
            </Form>
          </Col>

          <Col xs={24} lg={9}>
            <aside style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, overflow: 'hidden', position: 'sticky', top: 92 }}>
              <TourImage src={tour.imageUrl} alt={`Ảnh ${tour.destinationsName || tour.tourName}`} height={180} />
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: 13, color: colors.textSecondary }}>Tour đã chọn</p>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{tour.tourName}</h2>
                  <p style={{ margin: '6px 0 0', fontSize: 14, color: colors.textSecondary }}>{tour.description}</p>
                </div>
                <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: 14 }}>
                  <dt style={{ color: colors.textSecondary }}>Khởi hành</dt><dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>{tour.departuresName}</dd>
                  <dt style={{ color: colors.textSecondary }}>Ngày đi</dt><dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>{formatDate(tour.arrival)}</dd>
                  <dt style={{ color: colors.textSecondary }}>Ngày về</dt><dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>{formatDate(tour.leaving)}</dd>
                </dl>
                <div style={{ borderTop: `1px dashed ${colors.borderInput}`, paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: colors.textSecondary }}>{formatVND(tour.priceSale)} × {guest} khách</span><span>{formatVND(total)}</span></div>
                  {tour.discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: colors.textSecondary }}>Giảm giá (-{tour.discount}%)</span><span style={{ color: '#15803D' }}>đã áp dụng</span></div>}
                </div>
                <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700 }}>Tổng cộng</span>
                  <span className="price-sale" style={{ fontSize: 26 }}>{formatVND(total)}</span>
                </div>
                {children > 0 && <Alert type="info" showIcon message="Giá trẻ em tạm tính bằng giá người lớn." style={{ fontSize: 13 }} />}
                <Button size="large" loading={submitting} onClick={() => form.submit()} style={{ height: 52, background: colors.sale, borderColor: colors.sale, color: '#fff', fontWeight: 700 }}>
                  Xác nhận đặt tour
                </Button>
                <Link to="/search" style={{ textAlign: 'center', fontSize: 14, fontWeight: 600 }}>← Chọn tour khác</Link>
              </div>
            </aside>
          </Col>
        </Row>
      )}
    </div>
  );
}
