import api, { unwrapResponse } from './axiosInstance'
import { Address, ClientPreferences, ClientSummary, Invoice, MenuItem } from '@/types/api.types'
import { isRecord } from './apiEnvelope'
import { normalizeUserFromApi } from '@/lib/normalizeUser'

function trimStr(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

/** Accepte les formes courantes de `GET /clients/me/summary` (user imbriqué, champs à plat, `profile`, etc.). */
function normalizeClientSummary(raw: unknown): ClientSummary {
  if (!isRecord(raw)) {
    throw new Error('Résumé client invalide')
  }
  const topEmail =
    trimStr(raw.email) ||
    trimStr(raw.userEmail) ||
    (isRecord(raw.user) ? trimStr(raw.user.email) : '')

  const nested =
    (isRecord(raw.user) && raw.user) ||
    (isRecord(raw.profile) && raw.profile) ||
    (isRecord(raw.client) && raw.client) ||
    (isRecord(raw.customer) && raw.customer) ||
    null

  let userPayload: Record<string, unknown>
  if (nested) {
    userPayload = { ...nested }
    if (topEmail && !trimStr(userPayload.email)) {
      userPayload.email = topEmail
    }
  } else {
    userPayload = {
      id: raw.userId ?? raw.id,
      email: topEmail,
      fullName: raw.fullName ?? raw.name,
      name: raw.name,
      role: raw.role,
      phone: raw.phone,
    }
  }

  const user = normalizeUserFromApi(userPayload)
  const hasIdentity =
    Boolean(trimStr(user.email)) ||
    Boolean(trimStr(user.id)) ||
    (user.name !== 'Client' && Boolean(trimStr(user.name)))

  const hasStats =
    raw.loyaltyPoints != null ||
    raw.totalOrders != null ||
    raw.favoriteCount != null ||
    raw.points != null ||
    raw.ordersCount != null ||
    raw.favoritesCount != null

  if (!hasIdentity && !hasStats) {
    throw new Error('Résumé client invalide')
  }

  const resolvedUser = hasIdentity
    ? user
    : {
        id: '',
        name: 'Client',
        email: '',
        role: 'CLIENT' as const,
      }

  return {
    user: resolvedUser,
    loyaltyPoints: Number(raw.loyaltyPoints ?? raw.points ?? raw.loyaltyBalance ?? 0),
    totalOrders: Number(raw.totalOrders ?? raw.ordersCount ?? raw.orderCount ?? 0),
    favoriteCount: Number(raw.favoriteCount ?? raw.favoritesCount ?? raw.favoritesTotal ?? 0),
  }
}

function normalizeAddressRow(raw: unknown): Address | null {
  if (!isRecord(raw)) {
    return null
  }
  const id = raw.id != null ? String(raw.id) : ''
  if (!id) {
    return null
  }
  const street =
    typeof raw.street === 'string'
      ? raw.street
      : typeof raw.addressLine === 'string'
        ? raw.addressLine
        : ''
  return {
    id,
    label: typeof raw.label === 'string' ? raw.label : 'Adresse',
    street,
    city: typeof raw.city === 'string' ? raw.city : '',
    postalCode: typeof raw.postalCode === 'string' ? raw.postalCode : undefined,
    country: typeof raw.country === 'string' ? raw.country : undefined,
    isDefault: Boolean(raw.isDefault),
  }
}

function normalizeFavoriteItem(raw: unknown): MenuItem | null {
  if (!isRecord(raw)) {
    return null
  }
  const item = isRecord(raw.menuItem) ? (raw.menuItem as unknown as MenuItem) : (raw as unknown as MenuItem)
  if (typeof item.id === 'string' && typeof item.name === 'string') {
    return item
  }
  return null
}

function listOf<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    return raw as T[]
  }
  if (isRecord(raw) && Array.isArray(raw.data)) {
    return raw.data as T[]
  }
  return []
}

export const profileService = {
  getSummary: async () => {
    const res = await api.get<unknown>('/clients/me/summary')
    const raw = unwrapResponse<unknown>(res)
    return normalizeClientSummary(raw)
  },
  getPreferences: async () => {
    const res = await api.get<unknown>('/clients/me/preferences')
    return unwrapResponse<ClientPreferences>(res)
  },
  updatePreferences: async (data: ClientPreferences) => {
    const res = await api.patch<unknown>('/clients/me/preferences', data)
    return unwrapResponse<ClientPreferences>(res)
  },
  getAddresses: async () => {
    const res = await api.get<unknown>('/clients/me/addresses')
    const raw = unwrapResponse<unknown>(res)
    const rows = listOf<unknown>(raw)
    const out: Address[] = []
    for (const row of rows) {
      const a = normalizeAddressRow(row)
      if (a) {
        out.push(a)
      }
    }
    return out
  },
  /** Corps API : `CreateClientAddressDto` (`addressLine`, pas `street`). */
  addAddress: async (data: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }) => {
    const body = {
      label: data.label,
      addressLine: data.street,
      city: data.city,
      postalCode: data.postalCode,
      isDefault: data.isDefault,
    }
    const res = await api.post<unknown>('/clients/me/addresses', body)
    const created = unwrapResponse<unknown>(res)
    const normalized = normalizeAddressRow(created)
    if (!normalized) {
      throw new Error('Réponse adresse invalide')
    }
    return normalized
  },
  setDefaultAddress: async (addressId: string) => {
    const res = await api.patch<unknown>(`/clients/me/addresses/${addressId}/default`, {})
    return unwrapResponse<unknown>(res)
  },
  deleteAddress: async (addressId: string) => {
    await api.delete(`/clients/me/addresses/${addressId}`)
  },
  getFavorites: async () => {
    const res = await api.get<unknown>('/clients/me/favorites')
    const raw = unwrapResponse<unknown>(res)
    const rows = listOf<unknown>(raw)
    const items: MenuItem[] = []
    for (const row of rows) {
      const m = normalizeFavoriteItem(row)
      if (m) {
        items.push(m)
      }
    }
    return items
  },
  addFavorite: async (menuItemId: string) => {
    const res = await api.post<unknown>('/clients/me/favorites', { menuItemId })
    return unwrapResponse<unknown>(res)
  },
  removeFavorite: async (menuItemId: string) => {
    await api.delete(`/clients/me/favorites/${menuItemId}`)
  },
  getInvoices: async () => {
    const res = await api.get<unknown>('/clients/me/invoices')
    const raw = unwrapResponse<unknown>(res)
    return listOf<Invoice>(raw)
  },
}
