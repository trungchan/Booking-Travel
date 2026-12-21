import { CompassOutlined, HomeOutlined, LogoutOutlined, ProfileOutlined, TeamOutlined } from '@ant-design/icons';
import { App, Layout, Menu } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';
import logo from '../assets/logo.png';
import { logout } from '../redux/actions';
import { colors } from '../theme';

const { Sider, Content } = Layout;

export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const auth = useSelector((s) => s.auth);
  const selected = pathname.split('/')[2] || 'tours';

  const onMenu = ({ key }) => {
    if (key === 'home') return navigate('/');
    if (key === 'logout') {
      dispatch(logout());
      message.success('Đã đăng xuất');
      return navigate('/login');
    }
    return navigate(`/admin/${key}`);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={0} width={240} style={{ background: colors.navy }}>
        <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontWeight: 800, fontSize: 20, padding: '20px 20px 24px' }}>
          <img src={logo} alt="" width={32} height={32} />TRAVEL.
          <span style={{ fontSize: 11, fontWeight: 700, background: '#23415F', padding: '2px 6px', borderRadius: 4 }}>ADMIN</span>
        </Link>
        <Menu theme="dark" mode="inline" selectedKeys={[selected]} onClick={onMenu} style={{ background: colors.navy, borderInlineEnd: 0 }}
          items={[
            { key: 'tours', icon: <CompassOutlined />, label: 'Danh sách tour' },
            { key: 'bookings', icon: <ProfileOutlined />, label: 'Danh sách booking' },
            { key: 'users', icon: <TeamOutlined />, label: 'Người dùng' },
            { type: 'divider' },
            { key: 'home', icon: <HomeOutlined />, label: 'Xem trang khách' },
            { key: 'logout', icon: <LogoutOutlined />, label: `Đăng xuất (${auth.userName || ''})` },
          ]} />
      </Sider>
      <Content style={{ padding: '28px clamp(16px, 3vw, 32px) 48px', minWidth: 0 }}>
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </Content>
    </Layout>
  );
}
