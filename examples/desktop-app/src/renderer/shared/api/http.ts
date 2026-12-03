import axios from 'axios';
import { env } from '../config';

export const http = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: 15_000,
});
