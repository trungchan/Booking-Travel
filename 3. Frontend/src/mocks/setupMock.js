// Chế độ mock: chặn mọi request axios và trả dữ liệu giả, giống hành vi BE Spring Boot.
// Bật bằng: npm run dev:mock  (VITE_USE_MOCK=true)
import MockAdapter from 'axios-mock-adapter';
import { axiosClient } from '../api/Api';
import { bookings, departures, destinations, toTourDTO, tours, users } from './data';

// Lưu tạm vào sessionStorage để F5 không mất dữ liệu vừa thêm (đóng tab là reset)
const KEY = 'mockDb';
const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
const db = saved?.db || {
  tours: structuredClone(tours),
  bookings: structuredClone(bookings),
  users: structuredClone(users),
};
const nextId = saved?.nextId || { tours: 100, bookings: 100, users: 100 };
const persist = () => sessionStorage.setItem(KEY, JSON.stringify({ db, nextId }));

const num = (v) => (v === undefined || v === '' ? undefined : Number(v));
const has = (text, q) => String(text || '').toLowerCase().includes(String(q).trim().toLowerCase());

// Phân trang giống Spring Data (page bắt đầu từ 1)
const toPage = (list, params) => {
  const size = Number(params.size) || 5;
  const page = Math.max(Number(params.page) || 1, 1);
  const content = list.slice((page - 1) * size, page * size);
  return { content, totalElements: list.length, totalPages: Math.ceil(list.length / size), number: page - 1, size };
};

const sortBy = (list, sort) => {
  if (!sort) return list;
  const [field, dir = 'asc'] = String(sort).split(',');
  return [...list].sort((a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1));
};

const bookingDTO = (b) => {
  const tour = db.tours.find((t) => t.id === b.toursId);
  return {
    id: b.id, guest: b.guest, status: b.status, bookingDate: b.bookingDate,
    total_price: tour ? b.guest * tour.priceSale : 0,
    userId: String(db.users.find((u) => u.id === b.userId)?.userName ?? b.userId),
    toursName: tour?.tourName ?? '(tour đã xoá)',
  };
};

const userDTO = ({ password, ...u }) => u;

const body = (config) => (config.data ? JSON.parse(config.data) : {});
const idOf = (url) => Number(url.split('/').pop());
const isLoggedIn = (config) => Boolean(config.headers?.Authorization);

export function setupMock() {
  const mock = new MockAdapter(axiosClient, { delayResponse: 300 });
  // Sau mỗi thao tác ghi thì lưu lại
  axiosClient.interceptors.response.use((res) => {
    if (['post', 'put', 'delete'].includes(res.config.method)) persist();
    return res;
  });

  // ---- Tours ----
  mock.onGet(/Tours\/\d+$/).reply((c) => {
    const t = db.tours.find((x) => x.id === idOf(c.url));
    return t ? [200, t] : [404, { message: 'Không tìm thấy tour' }];
  });
  mock.onGet(/Tours$/).reply((c) => {
    const p = c.params || {};
    let list = db.tours.filter((t) =>
      (!p.search || has(t.tourName, p.search) || has(t.departuresName, p.search) || has(t.destinationsName, p.search)) &&
      (!p.findTour || t.status === p.findTour) &&
      (!p.searchDestination || has(t.destinationsName, p.searchDestination)) &&
      // 3 tham số dưới BE chưa hỗ trợ (cần bổ sung vào ToursFilterForm)
      (!p.departureName || has(t.departuresName, p.departureName)) &&
      (!p.arrivalFrom || t.arrival >= p.arrivalFrom) &&
      (!p.leavingTo || t.leaving <= p.leavingTo) &&
      (num(p.minPrice) === undefined || t.priceSale >= num(p.minPrice)) &&
      (num(p.maxPrice) === undefined || t.priceSale <= num(p.maxPrice)) &&
      (num(p.minDiscount) === undefined || t.discount >= num(p.minDiscount)) &&
      (num(p.maxDiscount) === undefined || t.discount <= num(p.maxDiscount)) &&
      (num(p.minRatting) === undefined || t.ratting >= num(p.minRatting)) &&
      (num(p.maxRatting) === undefined || t.ratting <= num(p.maxRatting)),
    );
    return [200, toPage(sortBy(list, p.sort), p)];
  });
  const tourFromForm = (f, id) => toTourDTO({
    id, tourName: f.name, imageUrl: f.imageUrl, ratting: Number(f.ratting), discount: Number(f.discount),
    arrival: f.arrival, leaving: f.leaving, description: f.description, price: Number(f.price),
    status: f.status, departuresId: Number(f.departuresId), destinationsId: Number(f.destinationsId),
  });
  mock.onPost(/Tours$/).reply((c) => { db.tours.unshift(tourFromForm(body(c), nextId.tours++)); return [200, 'Tạo tour thành công']; });
  mock.onPut(/Tours$/).reply((c) => {
    const f = body(c); const i = db.tours.findIndex((t) => t.id === f.id);
    if (i < 0) return [404, { message: 'Không tìm thấy tour' }];
    db.tours[i] = tourFromForm(f, f.id); return [200, 'Cập nhật thành công'];
  });
  mock.onDelete(/Tours\/\d+$/).reply((c) => { db.tours = db.tours.filter((t) => t.id !== idOf(c.url)); return [200, 'Đã xoá']; });

  // ---- Departures / Destinations ----
  mock.onGet(/departures$/).reply(200, departures);
  mock.onGet(/Destinations$/).reply(200, destinations);

  // ---- Bookings ----
  mock.onGet(/Bookings$/).reply((c) => {
    if (!isLoggedIn(c)) return [401, { message: 'Chưa đăng nhập' }];
    const p = c.params || {};
    const list = db.bookings.map(bookingDTO).filter((b) => !p.search || has(b.toursName, p.search)).reverse();
    return [200, toPage(list, p)];
  });
  mock.onPost(/Bookings$/).reply((c) => {
    if (!isLoggedIn(c)) return [401, { message: 'Chưa đăng nhập' }];
    const f = body(c);
    db.bookings.push({ id: nextId.bookings++, userId: Number(f.userId), toursId: Number(f.toursId), guest: Number(f.guest), status: Number(f.status) || 0, bookingDate: f.bookingDate });
    return [200, 'Đặt tour thành công'];
  });
  mock.onPut(/Bookings$/).reply((c) => {
    const f = body(c); const b = db.bookings.find((x) => x.id === f.id);
    if (!b) return [404, { message: 'Không tìm thấy booking' }];
    Object.assign(b, { guest: Number(f.guest), status: Number(f.status) }); return [200, 'Cập nhật thành công'];
  });
  mock.onDelete(/Bookings\/\d+$/).reply((c) => { db.bookings = db.bookings.filter((b) => b.id !== idOf(c.url)); return [200, 'Đã xoá']; });

  // ---- Users / Auth ----
  mock.onGet(/user$/).reply(() => [200, db.users.map(userDTO)]);
  mock.onPost(/auth\/login$/).reply((c) => {
    const { userName, password } = body(c);
    const u = db.users.find((x) => x.userName === userName && x.password === password);
    if (!u) return [401, { message: 'Sai tên đăng nhập hoặc mật khẩu.' }];
    return [200, { id: u.id, userName: u.userName, role: u.role, token: `mock-token-${u.id}` }];
  });
  mock.onPost(/Registers$/).reply((c) => {
    const f = body(c);
    if (db.users.some((u) => u.userName === f.userName)) return [400, { message: 'Tên đăng nhập đã tồn tại.' }];
    db.users.push({ id: nextId.users++, email: f.email, userName: f.userName, phone: f.phone, date: new Date().toISOString().slice(0, 10), role: 'USER', password: f.password });
    return [200, 'Đăng ký thành công'];
  });

  mock.onAny().reply((c) => [404, { message: `Mock chưa hỗ trợ ${c.method?.toUpperCase()} ${c.url}` }]);
  // eslint-disable-next-line no-console
  console.info('[mock] Đang dùng dữ liệu giả. Tài khoản: admin / 123456 (ADMIN), user / 123456 (USER)');
}
