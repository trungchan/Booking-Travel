import { Api } from './Api';

export const getListUserAPI = () => Api('GET', 'user');

// body: { userName, password } → { id, userName, role, token }
export const loginAPI = (body) => Api('POST', 'auth/login', body);

// body: { userName, email, phone, password, role }
export const registerAPI = (body) => Api('POST', 'Registers', body);
