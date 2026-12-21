// Dữ liệu giả lấy đúng theo "1. MySQL/Bookings Travel.sql" và đúng tên field DTO của BE.
import tour2 from '../assets/tours/tour2.jpg';
import tour3 from '../assets/tours/tour3.jpg';
import tour4 from '../assets/tours/tour4.jpg';
import tour5 from '../assets/tours/tour5.jpg';
import tour6 from '../assets/tours/tour6.jpg';

export const departures = [
  'Hà Nội', 'Hải Phòng', 'Nghệ An', 'Huế', 'Đà Nẵng', 'Nha Trang', 'Thành Phố Hồ Chí Minh',
].map((name, i) => ({ id: i + 1, name }));

export const destinations = [
  ['Hà Nội', 'Domestic'], ['Hà Giang', 'Domestic'], ['Ninh Bình', 'Domestic'], ['Sapa', 'Domestic'],
  ['Hải Phòng', 'Domestic'], ['Quảng Ninh', 'Domestic'], ['Nam Định', 'Domestic'], ['Nghệ An', 'Domestic'],
  ['Huế', 'Domestic'], ['Đà Nẵng', 'Domestic'], ['Nha Trang', 'Domestic'], ['Phú Quốc', 'Domestic'],
  ['Thành Phố Hồ Chí Minh', 'Domestic'], ['Đà Lạt', 'Domestic'], ['Bà Rịa Vũng Tàu', 'Domestic'],
  ['Nhật Bản', 'Foreign'], ['Hàn Quốc', 'Foreign'], ['Singapore', 'Foreign'], ['Thái Lan', 'Foreign'],
  ['Hồng Kông', 'Foreign'], ['Trung Quốc', 'Foreign'], ['Đài Loan', 'Foreign'], ['Pháp', 'Foreign'],
  ['Úc', 'Foreign'], ['Thụy Sĩ', 'Foreign'],
].map(([name, status], i) => ({ id: i + 1, name, status }));

// [departureId, destinationId, tourName, image, ratting, discount, arrival, leaving, description, price, status, priceSale]
const TOURS = [
  [7, 6, 'Du lịch Hạ Long', tour6, 4.6, 10, '2023-06-12', '2023-06-15', 'Hà Nội - Hạ Long - Yên Tử - Ninh Bình - Bái Đính - Tràng An (Khách sạn 4 sao)', 4999999, 'Domestic', 4499999],
  [1, 12, 'Du lịch Phú Quốc', tour5, 4.8, 10, '2023-06-15', '2023-06-18', 'Combo sunset beach resort and spa 4 sao', 6999999, 'Domestic', 6299999],
  [7, 1, 'Du lịch Hà Nội', tour3, 4.1, 5, '2023-06-15', '2023-06-20', 'Tuyệt tình cốc - Bái Đính - Tràng An - Hạ Long', 2999999, 'Domestic', 2849999],
  [1, 14, 'Du lịch Đà Lạt', tour4, 5.0, 20, '2023-07-02', '2023-07-16', 'Thác Đambri - Nông trại cún Puppy Farm - Đồi Chè Cầu Đất - Làng Hoa Vạn Thành', 3999999, 'Domestic', 3199999],
  [1, 11, 'Du lịch Nha Trang', tour5, 4.9, 30, '2023-06-12', '2023-07-20', 'Vinwonders - Tháp Bà Ponagar - I Resort', 9999999, 'Domestic', 6999999],
  [1, 10, 'Du lịch Đà Nẵng', tour2, 4.8, 40, '2023-06-12', '2023-07-19', 'Bà Nà - Hội An - Rừng Dừa Bảy Mẫu', 8999999, 'Domestic', 5399999],
  [1, 16, 'Du lịch Nhật Bản', null, 5.0, 20, '2023-08-15', '2023-08-23', 'Kobe - Osaka - Kyoto - Nagoya - Phú Sĩ - Tokyo', 39999999, 'Foreign', 31999999],
  [1, 19, 'Du lịch Thái Lan', null, 4.6, 10, '2023-09-12', '2023-09-18', 'Xem show Paris by Night - 40 năm', 39999999, 'Foreign', 35999999],
  [1, 21, 'Du lịch Trung Quốc', null, 4.6, 10, '2023-07-05', '2023-07-10', 'Thượng Hải - Hàng Châu - Tô Châu - Bắc Kinh - Thẩm Quyến', 29999999, 'Foreign', 26999999],
  [1, 17, 'Du lịch Hàn Quốc', null, 5.0, 10, '2023-08-11', '2023-08-15', 'Seoul - Jeju - Nami - Everland - Hero Show', 32999999, 'Foreign', 29699999],
  [1, 22, 'Du lịch Đài Loan', null, 4.6, 10, '2023-06-07', '2023-06-12', 'Cao Hùng - Đài Trung - Dương Minh Sơn - Đài Bắc (KS 4 sao)', 13999999, 'Foreign', 12599999],
  [1, 24, 'Du lịch Úc', null, 4.9, 10, '2023-09-12', '2023-09-18', 'Sydney - Blue Mountains - Canberra - Lễ hội hoa Floriade - Melbourne', 53999999, 'Foreign', 48599999],
];

const name = (list, id) => list.find((x) => x.id === id)?.name;

export const toTourDTO = (t) => ({
  ...t,
  departuresName: name(departures, t.departuresId),
  destinationsName: name(destinations, t.destinationsId),
  priceSale: Math.round((t.price * (100 - t.discount)) / 100),
});

export const tours = TOURS.map(([dep, des, tourName, imageUrl, ratting, discount, arrival, leaving, description, price, status], i) =>
  toTourDTO({ id: i + 1, departuresId: dep, destinationsId: des, tourName, imageUrl, ratting, discount, arrival, leaving, description, price, status }),
);

// Tài khoản giống dữ liệu SQL (mật khẩu đều là 123456): username1..6 = ADMIN, username7..10 = USER
export const users = [
  { id: 1, email: 'account11@gmail.com', userName: 'username1', phone: '098974573', date: '2023-09-01', role: 'ADMIN', password: '123456' },
  { id: 2, email: 'account12@gmail.com', userName: 'username2', phone: '0989745731', date: '2023-09-02', role: 'ADMIN', password: '123456' },
  { id: 7, email: 'account17@gmail.com', userName: 'username7', phone: '0989745736', date: '2023-09-05', role: 'USER', password: '123456' },
  { id: 8, email: 'account18@gmail.com', userName: 'username8', phone: '0989745737', date: '2023-09-07', role: 'USER', password: '123456' },
];

// [userId, tourId, guest, status]
export const bookings = [
  [1, 2, 2, 0, 1], [1, 11, 1, 2], [2, 6, 5, 1, 2], [7, 1, 1, 0], [8, 12, 2, 0], [2, 10, 2, 2], [7, 3, 2, 0],
].map(([userId, toursId, guest, status, children = 0], i) => {
  const u = users.find((x) => x.id === userId);
  return {
    id: i + 1, userId, toursId, guest, children, status, bookingDate: `2023-09-${String(10 + i).padStart(2, '0')}`,
    customerName: u.userName, customerPhone: u.phone, customerEmail: u.email, customerAddress: null, paymentMethod: 'BANK', note: null,
  };
});
