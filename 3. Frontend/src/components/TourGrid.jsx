import { Alert, Button, Col, Empty, Row, Skeleton } from 'antd';
import TourCard from './TourCard';

// Lưới tour có sẵn trạng thái đang tải / lỗi / rỗng
export default function TourGrid({ tours, loading, error, onRetry, variant = 'compact', cols = 4, skeletons = 4 }) {
  const span = { xs: 24, sm: 12, lg: 24 / cols };
  if (error) {
    return <Alert type="error" showIcon message="Không tải được danh sách tour" description={error} action={onRetry && <Button onClick={onRetry}>Thử lại</Button>} />;
  }
  if (loading) {
    return (
      <Row gutter={[24, 24]}>
        {Array.from({ length: skeletons }, (_, i) => (
          <Col key={i} {...span}><div style={{ background: '#fff', borderRadius: 14, padding: 16 }}><Skeleton.Image active style={{ width: '100%', height: 150 }} /><Skeleton active paragraph={{ rows: 2 }} /></div></Col>
        ))}
      </Row>
    );
  }
  if (!tours.length) return <Empty description="Chưa có tour nào" />;
  return (
    <Row gutter={[24, 24]}>
      {tours.map((t) => <Col key={t.id} {...span}><TourCard tour={t} variant={variant} /></Col>)}
    </Row>
  );
}
