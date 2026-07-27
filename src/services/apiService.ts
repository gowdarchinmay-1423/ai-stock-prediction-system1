/**
 * @file services/apiService.ts
 * Production Axios API Client with Request/Response Interceptors, Bearer Token Management,
 * and Centralized Error Handling for FastAPI Backend Integration.
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import env from '../config/environment';
import { parseApiError } from '../utils/helpers';
import { ApiResponse } from '../types';

export class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: env.api.baseUrl,
      timeout: env.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // REQUEST INTERCEPTOR: Inject Auth Bearer Token if available
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('finai_access_token');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    // RESPONSE INTERCEPTOR: Global response parsing and 401 unauthenticated handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          console.warn('[API Client] Unauthorized request (401). Clearing stale auth tokens.');
          localStorage.removeItem('finai_access_token');
        }
        const friendlyErrorMessage = parseApiError(error);
        return Promise.reject(new Error(friendlyErrorMessage));
      }
    );
  }

  // Generic HTTP GET method
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<ApiResponse<T> | T>(url, config);
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return (response.data as ApiResponse<T>).data;
    }
    return response.data as T;
  }

  // Generic HTTP POST method
  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<ApiResponse<T> | T>(url, data, config);
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return (response.data as ApiResponse<T>).data;
    }
    return response.data as T;
  }

  // Generic HTTP PUT method
  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<ApiResponse<T> | T>(url, data, config);
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return (response.data as ApiResponse<T>).data;
    }
    return response.data as T;
  }

  // Generic HTTP DELETE method
  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<ApiResponse<T> | T>(url, config);
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return (response.data as ApiResponse<T>).data;
    }
    return response.data as T;
  }
}

export const apiService = new ApiService();
export default apiService;
