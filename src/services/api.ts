import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Base URL - change for production
const BASE_URL = 'http://192.168.18.87:8005/api'; // Android Emulator
// const BASE_URL = 'http://localhost:8000/api'; // iOS Simulator
// const BASE_URL = 'https://your-domain.com/api'; // Production

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor - add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle 401
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('token');
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(email: string, password: string) {
    const response = await this.api.post('/login', { email, password });
    return response.data;
  }

  async logout() {
    await this.api.post('/logout');
  }

  async getUser() {
    const response = await this.api.get('/user');
    return response.data;
  }

  // Warga
  async getWargaList(params?: { search?: string; domisili?: string; page?: number }) {
    const response = await this.api.get('/warga', { params });
    return response.data;
  }

  async getWargaDetail(id: number) {
    const response = await this.api.post(`/warga/${id}/decrypt`);
    return response.data;
  }

  // Categories
  async getCategories(params?: { page?: number; per_page?: number }) {
    const response = await this.api.get('/finance/categories', { params });
    return response.data;
  }

  async createCategory(nama_kategori: string) {
    const response = await this.api.post('/finance/categories', { nama_kategori });
    return response.data;
  }

  async updateCategory(id: number, nama_kategori: string) {
    const response = await this.api.put(`/finance/categories/${id}`, { nama_kategori });
    return response.data;
  }

  async deleteCategory(id: number) {
    const response = await this.api.delete(`/finance/categories/${id}`);
    return response.data;
  }

  // Transactions
  async getTransactions(params?: { page?: number; per_page?: number }) {
    const response = await this.api.get('/finance/transactions', { params });
    return response.data;
  }

  async createTransaction(data: {
    kategori_id: number;
    tipe: 'in' | 'out';
    nama_pelaku: string;
    nominal: number;
    tanggal: string;
    keterangan?: string;
  }) {
    const response = await this.api.post('/finance/transactions', data);
    return response.data;
  }

  // Finance Report
  async getFinanceReport() {
    const response = await this.api.get('/finance/report');
    return response.data;
  }

  // Get token for PDF download
  async getToken() {
    return await SecureStore.getItemAsync('token');
  }
}

export const api = new ApiService();
export default api;
