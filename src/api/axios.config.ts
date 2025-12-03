import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from '@/utils/tokenManager';
import { authAPI } from './auth.api';

const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const createAxiosInstance = (): AxiosInstance => {
    const instance = axios.create({
        baseURL: API_BASE_URL,
        timeout: 30000,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            const token = tokenManager.getAccessToken();

            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }

            return config;
        },
        (error: AxiosError) => {
            return Promise.reject(error);
        }
    );

    instance.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const originalRequest = error.config as InternalAxiosRequestConfig & {
                _retry?: boolean;
            };

            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;

                try {
                    const refreshToken = tokenManager.getRefreshToken();

                    if (!refreshToken) {
                        handleLogout();
                        return Promise.reject(error);
                    }

                    const { accessToken } = await authAPI.refreshToken(refreshToken);
                    tokenManager.setAccessToken(accessToken);

                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    }

                    return instance(originalRequest);
                } catch (refreshError) {
                    handleLogout();
                    return Promise.reject(refreshError);
                }
            }

            return Promise.reject(error);
        }
    );

    return instance;
};

const handleLogout = (): void => {
    tokenManager.clearTokens();
    window.dispatchEvent(new CustomEvent('auth:logout'));

    if (window.location.pathname !== '/login') {
        window.location.href = '/login';
    }
};

export const createUploadAxiosInstance = (): AxiosInstance => {
    const instance = axios.create({
        baseURL: API_BASE_URL,
        timeout: 300000,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            const token = tokenManager.getAccessToken();

            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }

            return config;
        },
        (error: AxiosError) => {
            return Promise.reject(error);
        }
    );

    return instance;
};

export const axiosInstance = createAxiosInstance();

export const handleAPIError = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<{ message?: string; error?: string }>;

        if (!axiosError.response) {
            return 'Network error. Please check your connection.';
        }

        if (axiosError.response.data?.message) {
            return axiosError.response.data.message;
        }

        if (axiosError.response.data?.error) {
            return axiosError.response.data.error;
        }

        switch (axiosError.response.status) {
            case 400:
                return 'Bad request. Please check your input.';
            case 401:
                return 'Unauthorized. Please login again.';
            case 403:
                return 'Access forbidden.';
            case 404:
                return 'Resource not found.';
            case 413:
                return 'File size too large.';
            case 429:
                return 'Too many requests. Please try again later.';
            case 500:
                return 'Server error. Please try again later.';
            default:
                return `Request failed with status ${axiosError.response.status}`;
        }
    }

    return error instanceof Error ? error.message : 'An unexpected error occurred';
};

export default axiosInstance;