import { create } from 'zustand';
import { AuthState, LoginCredentials, User } from '../types/auth.types';
import { authAPI } from '../api/auth.api';
import { tokenManager } from '../utils/tokenManager';

interface AuthActions {
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    refreshAccessToken: () => Promise<void>;
    setUser: (user: User | null) => void;
    setError: (error: string | null) => void;
    clearError: () => void;
    initialize: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null });

        try {
            const response = await authAPI.login(credentials);

            tokenManager.setTokens(response.tokens);

            set({
                user: response.user,
                accessToken: response.tokens.accessToken,
                refreshToken: response.tokens.refreshToken,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });

            setupTokenExpirationListener(get);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            set({
                isLoading: false,
                error: errorMessage,
                isAuthenticated: false,
            });
            throw error;
        }
    },

    logout: async () => {
        set({ isLoading: true });

        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            tokenManager.clearTokens();

            set({
                user: null,
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });
        }
    },

    refreshAccessToken: async () => {
        const refreshToken = tokenManager.getRefreshToken();

        if (!refreshToken) {
            await get().logout();
            return;
        }

        try {
            const response = await authAPI.refreshToken(refreshToken);

            tokenManager.setAccessToken(response.accessToken);

            set({
                accessToken: response.accessToken,
                error: null,
            });
        } catch (error) {
            console.error('Token refresh failed:', error);
            await get().logout();
        }
    },

    setUser: (user: User | null) => {
        set({ user });
    },

    setError: (error: string | null) => {
        set({ error });
    },

    clearError: () => {
        set({ error: null });
    },

    initialize: async () => {
        const accessToken = tokenManager.getAccessToken();

        if (!accessToken) {
            set({ isLoading: false });
            return;
        }

        if (tokenManager.isTokenExpired(accessToken)) {
            await get().refreshAccessToken();
            return;
        }

        set({ isLoading: true });

        try {
            const user = await authAPI.getProfile();

            set({
                user,
                accessToken,
                refreshToken: tokenManager.getRefreshToken(),
                isAuthenticated: true,
                isLoading: false,
            });

            setupTokenExpirationListener(get);
        } catch (error) {
            console.error('Failed to fetch user profile:', error);
            await get().logout();
        }
    },
}));

const setupTokenExpirationListener = (get: () => AuthStore) => {
    tokenManager.onTokenExpiring(() => {
        get().refreshAccessToken();
    });
};

if (typeof window !== 'undefined') {
    window.addEventListener('auth:logout', () => {
        useAuthStore.getState().logout();
    });
}