import axios from 'axios';

const api = axios.create({
  baseURL: 'http://0.0.0.0:3001/api',
});

export default api;
