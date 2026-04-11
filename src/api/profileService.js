import api, { unwrapResponse } from './axiosInstance';
import { isRecord } from './apiEnvelope';
import { normalizeUserFromApi } from '@/lib/normalizeUser';
function trimStr(v) {
    return typeof v === 'string' ? v.trim() : '';
}
/** Accepte les formes courantes de `GET /clients/me/summary` (user imbriqué, champs à plat, `profile`, etc.). */
function normalizeClientSummary(raw) {
    if (!isRecord(raw)) {
        throw new Error('Résumé client invalide');
    }
    const topEmail = trimStr(raw.email) ||
        trimStr(raw.userEmail) ||
        (isRecord(raw.user) ? trimStr(raw.user.email) : '');
    const nested = (isRecord(raw.user) && raw.user) ||
        (isRecord(raw.profile) && raw.profile) ||
        (isRecord(raw.client) && raw.client) ||
        (isRecord(raw.customer) && raw.customer) ||
        null;
    let userPayload;
    if (nested) {
        userPayload = { ...nested };
        if (topEmail && !trimStr(userPayload.email)) {
            userPayload.email = topEmail;
        }
    }
    else {
        userPayload = {
            id: raw.userId ?? raw.id,
            email: topEmail,
            fullName: raw.fullName ?? raw.name,
            name: raw.name,
            role: raw.role,
            phone: raw.phone,
        };
    }
    const user = normalizeUserFromApi(userPayload);
    const hasIdentity = Boolean(trimStr(user.email)) ||
        Boolean(trimStr(user.id)) ||
        (user.name !== 'Client' && Boolean(trimStr(user.name)));
    const hasStats = raw.loyaltyPoints != null ||
        raw.totalOrders != null ||
        raw.favoriteCount != null ||
        raw.points != null ||
        raw.ordersCount != null ||
        raw.favoritesCount != null;
    if (!hasIdentity && !hasStats) {
        throw new Error('Résumé client invalide');
    }
    const resolvedUser = hasIdentity
        ? user
        : {
            id: '',
            name: 'Client',
            email: '',
            role: 'CLIENT',
        };
    return {
        user: resolvedUser,
        loyaltyPoints: Number(raw.loyaltyPoints ?? raw.points ?? raw.loyaltyBalance ?? 0),
        totalOrders: Number(raw.totalOrders ?? raw.ordersCount ?? raw.orderCount ?? 0),
        favoriteCount: Number(raw.favoriteCount ?? raw.favoritesCount ?? raw.favoritesTotal ?? 0),
    };
}
function normalizeAddressRow(raw) {
    if (!isRecord(raw)) {
        return null;
    }
    const id = raw.id != null ? String(raw.id) : '';
    if (!id) {
        return null;
    }
    const street = typeof raw.street === 'string'
        ? raw.street
        : typeof raw.addressLine === 'string'
            ? raw.addressLine
            : '';
    return {
        id,
        label: typeof raw.label === 'string' ? raw.label : 'Adresse',
        street,
        city: typeof raw.city === 'string' ? raw.city : '',
        postalCode: typeof raw.postalCode === 'string' ? raw.postalCode : undefined,
        country: typeof raw.country === 'string' ? raw.country : undefined,
        isDefault: Boolean(raw.isDefault),
    };
}
function normalizeFavoriteItem(raw) {
    if (!isRecord(raw)) {
        return null;
    }
    const item = isRecord(raw.menuItem) ? raw.menuItem : raw;
    if (typeof item.id === 'string' && typeof item.name === 'string') {
        return item;
    }
    return null;
}
function listOf(raw) {
    if (Array.isArray(raw)) {
        return raw;
    }
    if (isRecord(raw) && Array.isArray(raw.data)) {
        return raw.data;
    }
    return [];
}
export const profileService = {
    getSummary: async () => {
        const res = await api.get('/clients/me/summary');
        const raw = unwrapResponse(res);
        return normalizeClientSummary(raw);
    },
    getPreferences: async () => {
        const res = await api.get('/clients/me/preferences');
        return unwrapResponse(res);
    },
    updatePreferences: async (data) => {
        const res = await api.patch('/clients/me/preferences', data);
        return unwrapResponse(res);
    },
    getAddresses: async () => {
        const res = await api.get('/clients/me/addresses');
        const raw = unwrapResponse(res);
        const rows = listOf(raw);
        const out = [];
        for (const row of rows) {
            const a = normalizeAddressRow(row);
            if (a) {
                out.push(a);
            }
        }
        return out;
    },
    /** Corps API : `CreateClientAddressDto` (`addressLine`, pas `street`). */
    addAddress: async (data) => {
        const body = {
            label: data.label,
            addressLine: data.street,
            city: data.city,
            postalCode: data.postalCode,
            isDefault: data.isDefault,
        };
        const res = await api.post('/clients/me/addresses', body);
        const created = unwrapResponse(res);
        const normalized = normalizeAddressRow(created);
        if (!normalized) {
            throw new Error('Réponse adresse invalide');
        }
        return normalized;
    },
    setDefaultAddress: async (addressId) => {
        const res = await api.patch(`/clients/me/addresses/${addressId}/default`, {});
        return unwrapResponse(res);
    },
    deleteAddress: async (addressId) => {
        await api.delete(`/clients/me/addresses/${addressId}`);
    },
    getFavorites: async () => {
        const res = await api.get('/clients/me/favorites');
        const raw = unwrapResponse(res);
        const rows = listOf(raw);
        const items = [];
        for (const row of rows) {
            const m = normalizeFavoriteItem(row);
            if (m) {
                items.push(m);
            }
        }
        return items;
    },
    addFavorite: async (menuItemId) => {
        const res = await api.post('/clients/me/favorites', { menuItemId });
        return unwrapResponse(res);
    },
    removeFavorite: async (menuItemId) => {
        await api.delete(`/clients/me/favorites/${menuItemId}`);
    },
    getInvoices: async () => {
        const res = await api.get('/clients/me/invoices');
        const raw = unwrapResponse(res);
        return listOf(raw);
    },
};
