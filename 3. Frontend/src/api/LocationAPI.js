import { Api } from './Api';

// [{ id, name }]
export const getListDeparturesAPI = () => Api('GET', 'departures');
// [{ id, name, status: Domestic|Foreign }]
export const getListDestinationsAPI = () => Api('GET', 'Destinations');
