import { Button, Result } from 'antd';
import { Component } from 'react';

// Bắt lỗi khi hiển thị (render) để không bị trắng trang; hiện nội dung lỗi để dễ báo lại
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  componentDidUpdate(prev) {
    // Chuyển sang trang khác thì thử hiển thị lại
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <Result
        status="error"
        title="Trang gặp lỗi khi hiển thị"
        subTitle={<code style={{ wordBreak: 'break-word' }}>{String(error?.message || error)}</code>}
        extra={[
          <Button type="primary" key="reload" onClick={() => window.location.reload()}>Tải lại trang</Button>,
          <Button key="home" onClick={() => { window.location.href = '/'; }}>Về trang chủ</Button>,
        ]}
        style={{ padding: '64px 24px' }}
      />
    );
  }
}
