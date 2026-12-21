import { Api } from './Api';

// GET /Tours — page bắt đầu từ 1 (BE bật one-indexed-parameters)
// filters: search, findTour (Domestic|Foreign), searchDestination,
//          minPrice, maxPrice, minDiscount, maxDiscount, minRatting, maxRatting
// TODO BE: departureName, arrivalFrom, leavingTo (yyyy-MM-dd) — BE chưa có, hiện chỉ mock xử lý
export const getListToursAPI = ({ page = 1, size = 8, sort, ...filters } = {}) =>
  Api('GET', 'Tours', null, { page, size, sort, ...filters });

export const getTourByIdAPI = (id) => Api('GET', `Tours/${id}`);

// body: { name, imageUrl, ratting, discount, arrival, leaving, description, price, status, departuresId, destinationsId }
export const addTourAPI = (tour) => Api('POST', 'Tours', tour);
export const updateTourAPI = (tour) => Api('PUT', 'Tours', tour);
export const deleteTourAPI = (id) => Api('DELETE', `Tours/${id}`);
