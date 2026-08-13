import axios from 'axios';

const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'ngrok-skip-browser-warning': 'true',
  },
});

export default publicApi;
