import type { Game, OrderRecord, PublicUser } from '../types';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!res.ok) {
    const message =
      typeof data.error === 'string' ? data.error : 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى';
    const fieldErrors =
      data.fieldErrors && typeof data.fieldErrors === 'object'
        ? (data.fieldErrors as Record<string, string>)
        : undefined;
    throw new ApiError(res.status, message, fieldErrors);
  }

  return data as T;
}

export const api = {
  getMe: () => request<{ user: PublicUser | null }>('/api/auth/me'),

  register: (payload: { name: string; phone: string; email: string; password: string }) =>
    request<{ user: PublicUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginCustomer: (payload: { email: string; password: string }) =>
    request<{ user: PublicUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { email: string; password: string }) =>
    request<{ user: PublicUser }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  getGames: () => request<{ games: Game[] }>('/api/games'),

  getGameById: (id: string) => request<{ game: Game }>(`/api/games/${encodeURIComponent(id)}`),

  createOrder: (gameId: string) =>
    request<{ order: OrderRecord; whatsappUrl: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ gameId }),
    }),

  adminGetGames: () => request<{ games: Game[] }>('/api/admin/games'),

  adminCreateGame: (payload: Omit<Game, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>) =>
    request<{ game: Game }>('/api/admin/games', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminUpdateGame: (
    id: string,
    payload: Omit<Game, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>
  ) =>
    request<{ game: Game }>(`/api/admin/games/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  adminDeleteGame: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/games/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
