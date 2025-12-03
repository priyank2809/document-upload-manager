export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface User {
    id: string;
    email: string;
    name: string;
    role?: string;
}

export interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

export interface LoginResponse {
    user: User;
    tokens: AuthTokens;
}

export interface RefreshTokenResponse {
    accessToken: string;
}

export interface AuthError {
    message: string;
    code?: string;
    statusCode?: number;
}