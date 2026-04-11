import api, { unwrapResponse } from './axiosInstance';
import { normalizeUserFromApi } from '@/lib/normalizeUser';
import { isRecord } from './apiEnvelope';
function normalizeTokenUser(data) {
    const token = (typeof data.token === 'string' && data.token) ||
        (typeof data.accessToken === 'string' && data.accessToken) ||
        '';
    const userRaw = data.user;
    if (!token || userRaw === undefined || userRaw === null) {
        throw new Error('Réponse auth invalide');
    }
    const user = normalizeUserFromApi(userRaw);
    if (!user.email) {
        throw new Error('Réponse auth invalide (email manquant)');
    }
    return { token, user };
}
function parseAuthEnvelope(raw) {
    if (!isRecord(raw)) {
        throw new Error('Réponse auth invalide');
    }
    return {
        token: typeof raw.token === 'string' ? raw.token : '',
        accessToken: typeof raw.accessToken === 'string' ? raw.accessToken : undefined,
        user: raw.user,
    };
}
export const authService = {
    login: async (credentials) => {
        const res = await api.post('/auth/login', credentials);
        const raw = unwrapResponse(res);
        return normalizeTokenUser(parseAuthEnvelope(raw));
    },
    register: async (payload) => {
        const body = {
            email: payload.email.trim(),
            fullName: payload.fullName.trim(),
            password: payload.password,
            role: 'CLIENT',
        };
        if (payload.phone?.trim()) {
            body.phone = payload.phone.trim();
        }
        const res = await api.post('/auth/register', body);
        const raw = unwrapResponse(res);
        return normalizeTokenUser(parseAuthEnvelope(raw));
    },
    logout: async () => {
        await api.post('/auth/logout');
    },
};
