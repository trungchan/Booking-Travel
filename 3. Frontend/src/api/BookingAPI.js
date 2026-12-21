import { Api } from './Api';

// GET /Bookings — filters: search (tên tour), minBookingDate, maxBookingDate, minTotalPrice, maxTotalPrice
export const getListBookingsAPI = ({ page = 1, size = 8, sort, ...filters } = {}) =>
  Api('GET', 'Bookings', null, { page, size, sort, ...filters });

export const getBookingByIdAPI = (id) => Api('GET', `Bookings/${id}`);

// body: { id, guest, status (0 chưa thanh toán | 1 đã thanh toán | 2 huỷ), bookingDate, userId, toursId }
export const addBookingAPI = (booking) => Api('POST', 'Bookings', booking);
export const updateBookingAPI = (booking) => Api('PUT', 'Bookings', booking);
export const deleteBookingAPI = (id) => Api('DELETE', `Bookings/${id}`);
