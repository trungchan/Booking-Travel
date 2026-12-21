import { LogoutOutlined, MenuOutlined, SearchOutlined, SettingOutlined, ShoppingCartOutlined, UserOutlined } from '@ant-design/icons';
import { App, Badge, Button, Drawer, Dropdown, Grid, Input, Popover } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { logout } from '../redux/actions';
import { colors } from '../theme';
import { getCartTourId } from '../utils/cart';

const NAV = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/search?type=Domestic', label: 'Tour trong nước' },
  { to: '/search?type=Foreign', label: 'Tour nước ngoài' },
  { to: '/#footer', label: 'Liên hệ' },
];

export default function Header() {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.lg;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { message } = App.useApp();
  const auth = useSelector((s) => s.auth);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartId, setCartId] = useState(getCartTourId());

  useEffect(() => {
    const sync = () => setCartId(getCartTourId());
    window.addEventListener('cart:changed', sync);
    return () => window.removeEventListener('cart:changed', sync);
  }, []);

  const onSearch = (q) => {
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const onLogout = () => {
    dispatch(logout());
    message.success('Đã đăng xuất');
    navigate('/');
  };

  const userMenu = {
    items: [
      ...(auth.role === 'ADMIN' ? [{ key: 'admin', icon: <SettingOutlined />, label: 'Trang quản trị' }] : []),
      { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true },
    ],
    onClick: ({ key }) => (key === 'admin' ? navigate('/admin') : onLogout()),
  };

  const navLinkStyle = ({ isActive }) => ({
    color: isActive ? colors.primary : '#334155',
    fontWeight: 500,
    fontSize: 15,
  });

  return (
    <header style={{ background: '#fff', borderBottom: `1px solid ${colors.border}`, position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container" style={{ height: isDesktop ? 72 : 60, display: 'flex', alignItems: 'center', gap: 28 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: colors.navy, fontWeight: 800, fontSize: isDesktop ? 22 : 19 }}>
          <img src={logo} alt="" width={isDesktop ? 36 : 30} height={isDesktop ? 36 : 30} />
          TRAVEL.
        </Link>

        {isDesktop && (
          <nav style={{ display: 'flex', gap: 28, flexGrow: 1 }}>
            {NAV.map((n) => (
              <NavLink key={n.label} to={n.to} end={n.end} style={n.to.includes('?') || n.to.includes('#') ? () => navLinkStyle({ isActive: false }) : navLinkStyle}>
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
          <Popover
            open={searchOpen}
            onOpenChange={setSearchOpen}
            trigger="click"
            placement="bottomRight"
            content={<Input.Search autoFocus placeholder="Tên tour, điểm đến..." enterButton onSearch={onSearch} style={{ width: 300 }} />}
          >
            <Button type="text" aria-label="Tìm kiếm" icon={<SearchOutlined style={{ fontSize: 20 }} />} style={{ width: 44, height: 44 }} />
          </Popover>
          <Badge count={cartId ? 1 : 0} size="small" color={colors.sale} offset={[-6, 6]}>
            <Button
              type="text"
              aria-label="Giỏ hàng"
              icon={<ShoppingCartOutlined style={{ fontSize: 22 }} />}
              style={{ width: 44, height: 44 }}
              onClick={() => navigate(cartId ? `/booking/${cartId}` : '/search')}
            />
          </Badge>

          {isDesktop && (auth.token ? (
            <Dropdown menu={userMenu} placement="bottomRight">
              <Button icon={<UserOutlined />} style={{ marginLeft: 8 }}>{auth.userName || 'Tài khoản'}</Button>
            </Dropdown>
          ) : (
            <Button type="primary" style={{ marginLeft: 8, fontWeight: 600 }} onClick={() => navigate('/login')}>Đăng nhập</Button>
          ))}

          {!isDesktop && (
            <Button type="text" aria-label="Mở menu" icon={<MenuOutlined style={{ fontSize: 22 }} />} style={{ width: 44, height: 44 }} onClick={() => setDrawer(true)} />
          )}
        </div>
      </div>

      <Drawer title="TRAVEL." open={drawer} onClose={() => setDrawer(false)} width={280}>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }} onClick={() => setDrawer(false)}>
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} style={{ padding: '12px 4px', fontSize: 16, color: colors.text, fontWeight: 500 }}>{n.label}</Link>
          ))}
          <div style={{ borderTop: `1px solid ${colors.border}`, margin: '12px 0' }} />
          {auth.token ? (
            <>
              {auth.role === 'ADMIN' && <Link to="/admin" style={{ padding: '12px 4px', fontSize: 16 }}>Trang quản trị</Link>}
              <Button danger block onClick={onLogout}>Đăng xuất ({auth.userName})</Button>
            </>
          ) : (
            <Button type="primary" block onClick={() => navigate('/login')}>Đăng nhập</Button>
          )}
        </nav>
      </Drawer>
    </header>
  );
}
