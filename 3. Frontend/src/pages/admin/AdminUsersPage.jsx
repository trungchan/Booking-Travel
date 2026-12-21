import { Alert, Input, Table, Tag } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHead from '../../components/admin/PageHead';
import { fetchUsers } from '../../redux/actions';
import { colors } from '../../theme';
import { formatDate } from '../../utils/format';

export default function AdminUsersPage() {
  const dispatch = useDispatch();
  const { list, loading, error } = useSelector((s) => s.users);
  const [search, setSearch] = useState('');

  useEffect(() => { dispatch(fetchUsers()); }, [dispatch]);

  // BE trả toàn bộ user (chưa phân trang) → lọc ở FE
  const data = useMemo(() => {
    const k = search.trim().toLowerCase();
    return k ? list.filter((u) => [u.userName, u.email, u.phone].some((x) => String(x || '').toLowerCase().includes(k))) : list;
  }, [list, search]);

  const columns = [
    { title: '#', dataIndex: 'id', width: 70 },
    { title: 'Tên đăng nhập', dataIndex: 'userName', render: (v) => <b style={{ fontWeight: 600 }}>{v}</b> },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Số điện thoại', dataIndex: 'phone' },
    { title: 'Ngày tạo', dataIndex: 'date', render: formatDate },
    { title: 'Quyền', dataIndex: 'role', render: (r) => <Tag color={r === 'ADMIN' ? 'volcano' : 'blue'}>{r}</Tag> },
  ];

  return (
    <>
      <PageHead title="Người dùng" sub={`${list.length} tài khoản`} />
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <div style={{ background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 16, marginBottom: 20 }}>
        <Input.Search allowClear placeholder="Tìm theo tên, email, SĐT..." onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 420 }} />
      </div>
      <Table rowKey="id" columns={columns} dataSource={data} loading={loading} scroll={{ x: 760 }}
        style={{ background: '#fff', borderRadius: 14, border: `1px solid ${colors.border}`, overflow: 'hidden' }}
        pagination={{ pageSize: 10, showTotal: (t) => `${t} tài khoản` }} />
    </>
  );
}
