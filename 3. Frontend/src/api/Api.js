import axios from 'axios';
import { clearAuth, getToken } from '../utils/auth';

// Địa chỉ BE lấy từ biến môi trường (.env / .env.production), không hard-code.
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1/',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Gửi kèm JWT cho mọi request khi đã đăng nhập.
axiosClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token hết hạn / không hợp lệ → xoá thông tin đăng nhập.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      clearAuth();
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  },
);

// Lấy thông báo lỗi dễ đọc để hiển thị cho người dùng.
export const getErrorMessage = (error, fallback = 'Có lỗi xảy ra, vui lòng thử lại.') => {
  if (!error) return fallback;
  if (error.code === 'ERR_NETWORK') return 'Không kết nối được máy chủ. Kiểm tra BE đã chạy chưa.';
  const data = error.response?.data;
  if (typeof data === 'string' && data) return data;
  return data?.message || fallback;
};

// Bỏ các tham số rỗng để URL gọn và BE không nhận chuỗi rỗng.
const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

// Lỗi được ném ra (không nuốt lỗi) để màn hình hiển thị thông báo.
export const Api = (method, url, data, params) =>
  axiosClient({ method, url, data, params: cleanParams(params) }).then((res) => res.data);
