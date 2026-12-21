import { Alert, App, Button, Checkbox, Col, Form, Grid, Input, Row, Segmented } from 'antd';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/Api';
import hero3 from '../assets/hero/hero3.jpg';
import logo from '../assets/logo.png';
import { login, register } from '../redux/actions';
import { colors } from '../theme';

const loginError = (e) =>
  e?.code === 'ERR_NETWORK' ? getErrorMessage(e) : 'Sai tên đăng nhập hoặc mật khẩu.';

export default function LoginPage() {
  const screens = Grid.useBreakpoint();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const auth = useSelector((s) => s.auth);
  const [mode, setMode] = useState('login');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loginForm] = Form.useForm();

  if (auth.token) return <Navigate to={auth.role === 'ADMIN' ? '/admin' : '/'} replace />;

  const onLogin = async ({ userName, password }) => {
    setLoading(true); setError(null);
    try {
      const res = await dispatch(login(userName.trim(), password));
      message.success(`Xin chào ${res.userName}!`);
      navigate(location.state?.from || (res.role === 'ADMIN' ? '/admin' : '/'), { replace: true });
    } catch (e) {
      setError(loginError(e));
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async ({ confirm, ...form }) => {
    setLoading(true); setError(null);
    try {
      await dispatch(register(form));
      message.success('Đăng ký thành công, mời bạn đăng nhập.');
      setMode('login');
      loginForm.setFieldsValue({ userName: form.userName, password: '' });
    } catch (e) {
      setError(getErrorMessage(e, 'Đăng ký không thành công.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#fff' }}>
      {screens.md && (
        <section style={{ position: 'relative', flex: '1 1 50%', overflow: 'hidden' }}>
          <img src={hero3} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,20,40,.55)' }} />
          <div style={{ position: 'absolute', left: 64, right: 64, bottom: 72, color: '#fff' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontWeight: 800, fontSize: 24, marginBottom: 28 }}>
              <img src={logo} alt="" width={40} height={40} />TRAVEL.
            </Link>
            <p style={{ margin: 0, fontSize: 40, lineHeight: 1.2, fontWeight: 800 }}>Mỗi chuyến đi là một câu chuyện.</p>
            <p style={{ margin: '16px 0 0', fontSize: 17, lineHeight: 1.6, color: '#E8EEF6', maxWidth: 480 }}>
              Đăng nhập để đặt tour, theo dõi đơn và nhận ưu đãi dành riêng cho thành viên.
            </p>
          </div>
        </section>
      )}

      <section style={{ flex: '1 1 50%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {!screens.md && (
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: colors.navy, fontWeight: 800, fontSize: 22 }}>
              <img src={logo} alt="" width={36} height={36} />TRAVEL.
            </Link>
          )}
          <Segmented block size="large" value={mode} onChange={(v) => { setMode(v); setError(null); }}
            options={[{ label: 'Đăng nhập', value: 'login' }, { label: 'Đăng ký', value: 'register' }]} />

          {mode === 'login' ? (
            <Form form={loginForm} layout="vertical" onFinish={onLogin} requiredMark={false} initialValues={{ remember: true }}>
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Chào mừng trở lại</h1>
              <p style={{ margin: '8px 0 20px', color: colors.textSecondary }}>Nhập tên đăng nhập và mật khẩu của bạn.</p>
              <Form.Item name="userName" label="Tên đăng nhập" rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}>
                <Input size="large" autoComplete="username" />
              </Form.Item>
              <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}>
                <Input.Password size="large" autoComplete="current-password" status={error ? 'error' : undefined} />
              </Form.Item>
              {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} role="alert" />}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <Form.Item name="remember" valuePropName="checked" noStyle><Checkbox>Ghi nhớ đăng nhập</Checkbox></Form.Item>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); message.info('Vui lòng liên hệ tổng đài 1900 8888 để lấy lại mật khẩu.'); }} style={{ fontWeight: 600 }}>Quên mật khẩu?</a>
              </div>
              <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ height: 52, fontWeight: 700 }}>Đăng nhập</Button>
            </Form>
          ) : (
            <Form layout="vertical" onFinish={onRegister} requiredMark={false}>
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Tạo tài khoản</h1>
              <p style={{ margin: '8px 0 20px', color: colors.textSecondary }}>Chỉ mất chưa đến một phút.</p>
              <Form.Item name="userName" label="Tên đăng nhập" rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }, { min: 4, message: 'Tối thiểu 4 ký tự' }]}>
                <Input autoComplete="username" placeholder="vd: nguyenvana" />
              </Form.Item>
              <Row gutter={12}>
                <Col xs={24} sm={12}><Form.Item name="email" label="Email" rules={[{ required: true, message: 'Vui lòng nhập email' }, { type: 'email', message: 'Email không hợp lệ' }]}><Input autoComplete="email" /></Form.Item></Col>
                <Col xs={24} sm={12}><Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập SĐT' }, { pattern: /^0\d{9,10}$/, message: 'SĐT không hợp lệ' }]}><Input autoComplete="tel" /></Form.Item></Col>
              </Row>
              <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }, { min: 6, message: 'Tối thiểu 6 ký tự' }]}>
                <Input.Password autoComplete="new-password" />
              </Form.Item>
              <Form.Item name="confirm" label="Nhập lại mật khẩu" dependencies={['password']}
                rules={[{ required: true, message: 'Vui lòng nhập lại mật khẩu' }, ({ getFieldValue }) => ({ validator: (_, v) => (!v || v === getFieldValue('password') ? Promise.resolve() : Promise.reject(new Error('Mật khẩu không khớp'))) })]}>
                <Input.Password autoComplete="new-password" />
              </Form.Item>
              {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
              <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ height: 52, fontWeight: 700 }}>Đăng ký</Button>
            </Form>
          )}
          <p style={{ margin: 0, fontSize: 13, color: colors.textSecondary, textAlign: 'center' }}>
            <Link to="/">← Về trang chủ</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
