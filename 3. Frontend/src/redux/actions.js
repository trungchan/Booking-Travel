import { getErrorMessage } from '../api/Api';
import { addBookingAPI, deleteBookingAPI, getListBookingsAPI, updateBookingAPI } from '../api/BookingAPI';
import { getListDeparturesAPI, getListDestinationsAPI } from '../api/LocationAPI';
import { addTourAPI, deleteTourAPI, getListToursAPI, getTourByIdAPI, updateTourAPI } from '../api/ToursAPI';
import { getListUserAPI, loginAPI, registerAPI } from '../api/UserAPI';
import { clearAuth, saveAuth } from '../utils/auth';
import * as T from './types';

// ---- Tours ----
export const fetchTours = (query) => async (dispatch) => {
  dispatch({ type: T.TOURS_REQUEST });
  try {
    dispatch({ type: T.TOURS_SUCCESS, payload: await getListToursAPI(query) });
  } catch (e) {
    dispatch({ type: T.TOURS_FAILURE, payload: getErrorMessage(e) });
  }
};

export const fetchTourDetail = (id) => async (dispatch) => {
  dispatch({ type: T.TOUR_DETAIL_REQUEST });
  try {
    dispatch({ type: T.TOUR_DETAIL_SUCCESS, payload: await getTourByIdAPI(id) });
  } catch (e) {
    dispatch({ type: T.TOUR_DETAIL_FAILURE, payload: getErrorMessage(e, 'Không tìm thấy tour.') });
  }
};

// Các thao tác ghi: trả Promise để màn hình tự hiện thông báo thành công / lỗi
export const createTour = (tour) => () => addTourAPI(tour);
export const updateTour = (tour) => () => updateTourAPI(tour);
export const removeTour = (id) => () => deleteTourAPI(id);

// ---- Điểm đi / điểm đến ----
export const fetchLocations = () => async (dispatch) => {
  try {
    const [departures, destinations] = await Promise.all([getListDeparturesAPI(), getListDestinationsAPI()]);
    dispatch({ type: T.LOCATIONS_SUCCESS, payload: { departures, destinations } });
  } catch {
    // Không chặn màn hình nếu lỗi: ô chọn chỉ trống
  }
};

// ---- Bookings ----
export const fetchBookings = (query) => async (dispatch) => {
  dispatch({ type: T.BOOKINGS_REQUEST });
  try {
    dispatch({ type: T.BOOKINGS_SUCCESS, payload: await getListBookingsAPI(query) });
  } catch (e) {
    dispatch({ type: T.BOOKINGS_FAILURE, payload: getErrorMessage(e) });
  }
};
export const createBooking = (booking) => () => addBookingAPI(booking);
export const updateBooking = (booking) => () => updateBookingAPI(booking);
export const removeBooking = (id) => () => deleteBookingAPI(id);

// ---- Users / Auth ----
export const fetchUsers = () => async (dispatch) => {
  dispatch({ type: T.USERS_REQUEST });
  try {
    dispatch({ type: T.USERS_SUCCESS, payload: await getListUserAPI() });
  } catch (e) {
    dispatch({ type: T.USERS_FAILURE, payload: getErrorMessage(e) });
  }
};

export const login = (userName, password) => async (dispatch) => {
  const res = await loginAPI({ userName, password });
  const auth = { token: res.token, role: res.role, id: String(res.id), userName: res.userName || userName };
  saveAuth(auth);
  dispatch({ type: T.LOGIN_SUCCESS, payload: auth });
  return auth;
};

export const register = (form) => () => registerAPI({ ...form, role: 'USER' });

export const logout = () => (dispatch) => {
  clearAuth();
  dispatch({ type: T.LOGOUT });
};
