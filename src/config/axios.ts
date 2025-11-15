import axios from 'axios';

const ClientAxios = axios.create({
baseURL: `http://localhost:3000`,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
//   withCredentials: true,
});

export default ClientAxios;