// Thông tin đăng nhập lưu ở localStorage (giữ đúng key cũ: token, role, id).
const KEYS = ['token', 'role', 'id', 'userName'];

export const getToken = () => localStorage.getItem('token');
export const getAuth = () => ({
  token: localStorage.getItem('token'),
  role: localStorage.getItem('role'),
  id: localStorage.getItem('id'),
  userName: localStorage.getItem('userName'),
});
export const saveAuth = ({ token, role, id, userName }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('role', role);
  localStorage.setItem('id', String(id));
  localStorage.setItem('userName', userName || '');
};
export const clearAuth = () => KEYS.forEach((k) => localStorage.removeItem(k));
export const isAdmin = () => localStorage.getItem('role') === 'ADMIN';
