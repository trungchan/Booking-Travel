import { combineReducers } from 'redux';
import { getAuth } from '../utils/auth';
import * as T from './types';

const emptyPage = { content: [], totalElements: 0, totalPages: 0 };

// Reducer cho danh sách có phân trang: luôn trả state mới, không sửa trực tiếp state cũ
const pageReducer = (REQ, OK, FAIL) => (state = { ...emptyPage, loading: false, error: null }, action) => {
  switch (action.type) {
    case REQ: return { ...state, loading: true, error: null };
    case OK: return { ...emptyPage, ...(action.payload || {}), loading: false, error: null };
    case FAIL: return { ...state, loading: false, error: action.payload };
    default: return state;
  }
};

const tourDetail = (state = { data: null, loading: false, error: null }, action) => {
  switch (action.type) {
    case T.TOUR_DETAIL_REQUEST: return { data: null, loading: true, error: null };
    case T.TOUR_DETAIL_SUCCESS: return { data: action.payload, loading: false, error: null };
    case T.TOUR_DETAIL_FAILURE: return { data: null, loading: false, error: action.payload };
    default: return state;
  }
};

const locations = (state = { departures: [], destinations: [] }, action) =>
  action.type === T.LOCATIONS_SUCCESS
    ? { departures: action.payload.departures || [], destinations: action.payload.destinations || [] }
    : state;

const users = (state = { list: [], loading: false, error: null }, action) => {
  switch (action.type) {
    case T.USERS_REQUEST: return { ...state, loading: true, error: null };
    case T.USERS_SUCCESS: return { list: Array.isArray(action.payload) ? action.payload : [], loading: false, error: null };
    case T.USERS_FAILURE: return { ...state, loading: false, error: action.payload };
    default: return state;
  }
};

const auth = (state = getAuth(), action) => {
  switch (action.type) {
    case T.LOGIN_SUCCESS: return { ...action.payload };
    case T.LOGOUT: return { token: null, role: null, id: null, userName: null };
    default: return state;
  }
};

export default combineReducers({
  tours: pageReducer(T.TOURS_REQUEST, T.TOURS_SUCCESS, T.TOURS_FAILURE),
  tourDetail,
  locations,
  bookings: pageReducer(T.BOOKINGS_REQUEST, T.BOOKINGS_SUCCESS, T.BOOKINGS_FAILURE),
  users,
  auth,
});
