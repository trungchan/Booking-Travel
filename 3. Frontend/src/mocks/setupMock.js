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

// Giống BookingsDTO của BE
const bookingDTO = (b) => {
  const tour = db.tours.find((t) => t.id === b.toursId);
  return {
    ...b,
    total_price: tour ? b.guest * tour.priceSale : 0,
    userName: db.users.find((u) => u.id === b.userId)?.userName,
    toursName: tour?.tourName ?? '(tour đã xoá)',
  };
};
// Token mock dạng "mock-token-<userId>"
const currentUser = (config) => {
  const id = Number(String(config.headers?.Authorization || '').replace('Bearer mock-token-', ''));
  return db.users.find((u) => u.id === id);
};
const err = (status, message) => [status, { status, message }];

const userDTO = ({ password, ...u }) => u;

const body = (config) => (config.data ? JSON.parse(config.data) : {});
const idOf = (url) => Number(url.split('/').pop());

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
  // Phân quyền giống BE: xem booking / sửa / xoá cần ADMIN, đặt tour cần đăng nhập
  mock.onGet(/Bookings$/).reply((c) => {
    const me = currentUser(c);
    if (!me) return err(401, 'Bạn cần đăng nhập');
    if (me.role !== 'ADMIN') return err(403, 'Bạn không có quyền thực hiện thao tác này');
    const p = c.params || {};
    const list = db.bookings.map(bookingDTO)
      .filter((b) => !p.search || [b.toursName, b.userName, b.customerName, b.customerPhone].some((x) => has(x, p.search)))
      .reverse();
    return [200, toPage(list, p)];
  });
  mock.onPost(/Bookings$/).reply((c) => {
    const me = currentUser(c);
    if (!me) return err(401, 'Bạn cần đăng nhập');
    const f = body(c);
    const isAdmin = me.role === 'ADMIN';
    if (!db.tours.some((t) => t.id === Number(f.toursId))) return err(404, `Không tìm thấy tour #${f.toursId}`);
    if ((f.children || 0) >= f.guest) return err(400, 'Phải có ít nhất 1 người lớn');
    const b = {
      id: nextId.bookings++, userId: isAdmin && f.userId ? Number(f.userId) : me.id, toursId: Number(f.toursId),
      guest: Number(f.guest), children: Number(f.children) || 0, status: isAdmin ? Number(f.status) || 0 : 0,
      bookingDate: new Date().toISOString().slice(0, 10), customerName: f.customerName, customerPhone: f.customerPhone,
      customerEmail: f.customerEmail, customerAddress: f.customerAddress, paymentMethod: f.paymentMethod, note: f.note,
    };
    db.bookings.push(b);
    return [201, bookingDTO(b)];
  });
  mock.onPut(/Bookings$/).reply((c) => {
    const f = body(c); const b = db.bookings.find((x) => x.id === f.id);
    if (!b) return err(404, 'Không tìm thấy booking');
    if ((f.children || 0) >= f.guest) return err(400, 'Phải có ít nhất 1 người lớn');
    Object.assign(b, { guest: Number(f.guest), children: Number(f.children) || 0, status: Number(f.status) });
    ['customerName', 'customerPhone'].forEach((k) => { if (f[k] !== undefined) b[k] = f[k]; });
    return [200, bookingDTO(b)];
  });
  mock.onDelete(/Bookings\/\d+$/).reply((c) => { db.bookings = db.bookings.filter((b) => b.id !== idOf(c.url)); return [200, 'Đã xoá']; });

  // ---- Users / Auth ----
  mock.onGet(/user$/).reply(() => [200, db.users.map(userDTO)]);
  mock.onPost(/auth\/login$/).reply((c) => {
    const { userName, password } = body(c);
    const u = db.users.find((x) => x.userName === userName && x.password === password);
    if (!u) return err(401, 'Sai tên đăng nhập hoặc mật khẩu.');
    return [200, { id: u.id, userName: u.userName, role: u.role, token: `mock-token-${u.id}` }];
  });
  mock.onPost(/Registers$/).reply((c) => {
    const f = body(c);
    if (db.users.some((u) => u.userName === f.userName)) return err(400, 'Tên đăng nhập đã tồn tại.');
    db.users.push({ id: nextId.users++, email: f.email, userName: f.userName, phone: f.phone, date: new Date().toISOString().slice(0, 10), role: 'USER', password: f.password });
    return [201, 'Create successfully!'];
  });

  mock.onAny().reply((c) => [404, { message: `Mock chưa hỗ trợ ${c.method?.toUpperCase()} ${c.url}` }]);
  // eslint-disable-next-line no-console
  console.info('[mock] Đang dùng dữ liệu giả. Tài khoản: username1 / 123456 (ADMIN), username7 / 123456 (USER)');
}
