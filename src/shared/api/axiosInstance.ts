import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5202/api';

export interface AuthSessionPayload {
    accessToken: string;
    refreshToken: string;
    refreshTokenExpiresAt?: string;
    userId: number;
    email: string;
    role: 'specialist' | 'employer';
    specialistProfileId?: number | null;
    companyId?: number | null;
    displayName: string;
}

export function saveAuthSession(data: AuthSessionPayload) {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('scoutly_authenticated', 'true');
    localStorage.setItem('scoutly_role', data.role);
    localStorage.setItem('scoutly_user_id', String(data.userId));
    localStorage.setItem('scoutly_display_name', data.displayName);

    if (data.specialistProfileId) {
        localStorage.setItem(
            'scoutly_specialist_profile_id',
            String(data.specialistProfileId)
        );
    } else {
        localStorage.removeItem('scoutly_specialist_profile_id');
    }

    if (data.companyId) {
        localStorage.setItem('scoutly_company_id', String(data.companyId));
    } else {
        localStorage.removeItem('scoutly_company_id');
    }

    window.dispatchEvent(new Event('scoutly-auth-change'));
}

export function clearAuthSession() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('scoutly_authenticated');
    localStorage.removeItem('scoutly_role');
    localStorage.removeItem('scoutly_user_id');
    localStorage.removeItem('scoutly_specialist_profile_id');
    localStorage.removeItem('scoutly_company_id');
    localStorage.removeItem('scoutly_display_name');

    window.dispatchEvent(new Event('scoutly-auth-change'));
}

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const requestUrl = originalRequest?.url ?? '';

        const isAuthEndpoint =
            requestUrl.includes('/Auth/login') ||
            requestUrl.includes('/Auth/register') ||
            requestUrl.includes('/Auth/refresh');

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !isAuthEndpoint
        ) {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                clearAuthSession();
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    refreshPromise = axios
                        .post<AuthSessionPayload>(`${API_URL}/Auth/refresh`, {
                            refreshToken,
                        })
                        .then((res) => {
                            saveAuthSession(res.data);
                            return res.data.accessToken;
                        })
                        .finally(() => {
                            refreshPromise = null;
                        });
                }

                const newAccessToken = await refreshPromise;
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                clearAuthSession();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);