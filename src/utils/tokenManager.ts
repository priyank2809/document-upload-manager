import { AuthTokens } from '@/types/auth.types';

class TokenManager {
    private accessToken: string | null = null;
    private refreshToken: string | null = null;
    private tokenExpirationTimer: NodeJS.Timeout | null = null;

    setTokens(tokens: AuthTokens): void {
        this.accessToken = tokens.accessToken;
        this.refreshToken = tokens.refreshToken;
        this.setExpirationTimer(tokens.accessToken);
    }

    getAccessToken(): string | null {
        return this.accessToken;
    }

    getRefreshToken(): string | null {
        return this.refreshToken;
    }

    setAccessToken(accessToken: string): void {
        this.accessToken = accessToken;
        this.setExpirationTimer(accessToken);
    }

    clearTokens(): void {
        this.accessToken = null;
        this.refreshToken = null;
        if (this.tokenExpirationTimer) {
            clearTimeout(this.tokenExpirationTimer);
            this.tokenExpirationTimer = null;
        }
    }

    isAuthenticated(): boolean {
        return this.accessToken !== null;
    }

    private decodeToken(token: string): any {
        try {
            const base64Url = token.split('.')[1];
            if (!base64Url) return null;

            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );

            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    }

    getTokenExpiration(token: string): number | null {
        const decoded = this.decodeToken(token);
        if (!decoded || !decoded.exp) return null;
        return decoded.exp * 1000;
    }

    isTokenExpired(token: string): boolean {
        const expiration = this.getTokenExpiration(token);
        if (!expiration) return true;
        return Date.now() >= expiration;
    }

    getTimeUntilExpiration(token: string): number {
        const expiration = this.getTokenExpiration(token);
        if (!expiration) return 0;
        return Math.max(0, expiration - Date.now());
    }

    private setExpirationTimer(token: string): void {
        if (this.tokenExpirationTimer) {
            clearTimeout(this.tokenExpirationTimer);
        }

        const timeUntilExpiration = this.getTimeUntilExpiration(token);
        const refreshTime = Math.max(0, timeUntilExpiration - 60000);

        this.tokenExpirationTimer = setTimeout(() => {
            window.dispatchEvent(new CustomEvent('tokenExpiring'));
        }, refreshTime);
    }

    onTokenExpiring(callback: () => void): () => void {
        const handler = () => callback();
        window.addEventListener('tokenExpiring', handler);
        return () => {
            window.removeEventListener('tokenExpiring', handler);
        };
    }
}

export const tokenManager = new TokenManager();