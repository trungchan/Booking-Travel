import dayjs from 'dayjs';

// 6999999 → "6.999.999đ"
export const formatVND = (value) =>
  value === undefined || value === null || value === '' ? '—' : `${Math.round(Number(value)).toLocaleString('vi-VN')}đ`;

// BE có thể trả ngày dạng "2023-06-12" hoặc timestamp
export const formatDate = (value) => (value ? dayjs(value).format('DD/MM/YYYY') : '—');

export const TOUR_STATUS = { Domestic: 'Trong nước', Foreign: 'Nước ngoài' };
export const BOOKING_STATUS = {
  0: { label: 'Chưa thanh toán', color: 'gold' },
  1: { label: 'Đã thanh toán', color: 'green' },
  2: { label: 'Đã huỷ', color: 'red' },
};

export const PAYMENT_METHOD = { BANK: 'Chuyển khoản', OFFICE: 'Trực tiếp', ONLINE: 'Online' };
