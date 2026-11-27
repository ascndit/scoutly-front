import { api, type AuthSessionPayload } from '../../../shared/api/axiosInstance';
export interface CaptchaResponse {
    captchaId: string;
    imageDataUrl: string;
    expiresInSeconds: number;
}

export interface RegisterRequest {
    email: string;
    password: string;
    role: 'specialist' | 'employer';
    captchaId: string;
    captchaCode: string;
    firstName?: string | null;
    lastName?: string | null;
    companyName?: string | null;
    companyId?: number | null;
}

export interface LoginRequest {
    email: string;
    password: string;
    captchaId: string;
    captchaCode: string;
}

export interface CurrentUserResponse {
    userId: number;
    email: string;
    role: 'specialist' | 'employer';
    specialistProfileId?: number | null;
    companyId?: number | null;
    displayName: string;
}

export const authApi = {
    getCaptcha: async () => {
        const { data } = await api.get<CaptchaResponse>('/Auth/captcha');
        return data;
    },

    register: async (payload: RegisterRequest) => {
        const { data } = await api.post<AuthSessionPayload>('/Auth/register', payload);
        return data;
    },

    login: async (payload: LoginRequest) => {
        const { data } = await api.post<AuthSessionPayload>('/Auth/login', payload);
        return data;
    },

    getMe: async () => {
        const { data } = await api.get<CurrentUserResponse>('/Auth/me');
        return data;
    },

    logout: async (refreshToken: string | null) => {
        await api.post('/Auth/logout', { refreshToken });
    },
};