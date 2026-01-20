import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  User,
  LoginResponse,
  Brand,
  BrandCreate,
  BrandUpdate,
  BucketSize,
  BucketSizeCreate,
  BucketSizeUpdate,
  PaintInventory,
  PaintInventoryCreate,
  PaintInventoryUpdate,
  Accessory,
  AccessoryCreate,
  AccessoryUpdate,
  Bill,
  BillSummary,
  BillCreate,
  DashboardSummary,
} from '../types';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email: string, password: string): Promise<AxiosResponse<LoginResponse>> => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },
  getMe: (): Promise<AxiosResponse<User>> => api.get('/auth/me'),
  register: (userData: { name: string; email: string; password: string; role?: string }): Promise<AxiosResponse<User>> =>
    api.post('/auth/register', userData),
  initSuperAdmin: (): Promise<AxiosResponse<User>> => api.post('/auth/init-super-admin'),
};

// Brand APIs
export const brandAPI = {
  getAll: (): Promise<AxiosResponse<Brand[]>> => api.get('/brands'),
  getById: (id: number): Promise<AxiosResponse<Brand>> => api.get(`/brands/${id}`),
  create: (data: BrandCreate): Promise<AxiosResponse<Brand>> => api.post('/brands', data),
  update: (id: number, data: BrandUpdate): Promise<AxiosResponse<Brand>> => api.put(`/brands/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> => api.delete(`/brands/${id}`),
};

// Bucket Size APIs
export const bucketSizeAPI = {
  getAll: (): Promise<AxiosResponse<BucketSize[]>> => api.get('/bucket-sizes'),
  getById: (id: number): Promise<AxiosResponse<BucketSize>> => api.get(`/bucket-sizes/${id}`),
  create: (data: BucketSizeCreate): Promise<AxiosResponse<BucketSize>> => api.post('/bucket-sizes', data),
  update: (id: number, data: BucketSizeUpdate): Promise<AxiosResponse<BucketSize>> =>
    api.put(`/bucket-sizes/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> => api.delete(`/bucket-sizes/${id}`),
};

// Inventory APIs
interface InventoryParams {
  brand_id?: number;
  bucket_size_id?: number;
  low_stock_only?: boolean;
}

export const inventoryAPI = {
  getAll: (params: InventoryParams = {}): Promise<AxiosResponse<PaintInventory[]>> =>
    api.get('/inventory/paint', { params }),
  getById: (id: number): Promise<AxiosResponse<PaintInventory>> => api.get(`/inventory/paint/${id}`),
  create: (data: PaintInventoryCreate): Promise<AxiosResponse<PaintInventory>> => api.post('/inventory/paint', data),
  update: (id: number, data: PaintInventoryUpdate): Promise<AxiosResponse<PaintInventory>> =>
    api.put(`/inventory/paint/${id}`, data),
  updateStock: (id: number, quantity: number): Promise<AxiosResponse<PaintInventory>> =>
    api.patch(`/inventory/paint/${id}/stock`, { quantity }),
  delete: (id: number): Promise<AxiosResponse<void>> => api.delete(`/inventory/paint/${id}`),
};

// Accessory APIs
interface AccessoryParams {
  low_stock_only?: boolean;
}

export const accessoryAPI = {
  getAll: (params: AccessoryParams = {}): Promise<AxiosResponse<Accessory[]>> => api.get('/accessories', { params }),
  getById: (id: number): Promise<AxiosResponse<Accessory>> => api.get(`/accessories/${id}`),
  create: (data: AccessoryCreate): Promise<AxiosResponse<Accessory>> => api.post('/accessories', data),
  update: (id: number, data: AccessoryUpdate): Promise<AxiosResponse<Accessory>> =>
    api.put(`/accessories/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> => api.delete(`/accessories/${id}`),
};

// Billing APIs
interface BillParams {
  start_date?: string;
  end_date?: string;
}

export const billingAPI = {
  getAll: (params: BillParams = {}): Promise<AxiosResponse<BillSummary[]>> => api.get('/bills', { params }),
  getById: (id: number): Promise<AxiosResponse<Bill>> => api.get(`/bills/${id}`),
  create: (data: BillCreate): Promise<AxiosResponse<Bill>> => api.post('/bills', data),
  getByNumber: (billNumber: string): Promise<AxiosResponse<Bill>> => api.get(`/bills/by-number/${billNumber}`),
};

// Dashboard APIs
export const dashboardAPI = {
  getSummary: (): Promise<AxiosResponse<DashboardSummary>> => api.get('/dashboard/summary'),
};

export default api;
