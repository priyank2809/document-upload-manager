import axiosInstance, { handleAPIError } from './axios.config';
import {
    LoginCredentials,
    LoginResponse,
    RefreshTokenResponse,
    User,
} from '@/types/auth.types';

const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
        const response = await axiosInstance.post<LoginResponse>(
            '/auth/login',
            credentials
        );
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const refreshToken = async (refreshToken: string): Promise<RefreshTokenResponse> => {
    try {
        const response = await axiosInstance.post<RefreshTokenResponse>(
            '/auth/refresh',
            { refreshToken }
        );
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const logout = async (): Promise<void> => {
    try {
        await axiosInstance.post('/auth/logout');
    } catch (error) {
        console.error('Logout error:', error);
    }
};

const getProfile = async (): Promise<User> => {
    try {
        const response = await axiosInstance.get<User>('/auth/profile');
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const verifyToken = async (): Promise<boolean> => {
    try {
        await axiosInstance.get('/auth/verify');
        return true;
    } catch (error) {
        return false;
    }
};

export const authAPI = {
    login,
    refreshToken,
    logout,
    getProfile,
    verifyToken,
};