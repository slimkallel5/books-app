import type {
  Book,
  BookDetail,
  BookListQuery,
  Category,
  CreateOrderInput,
  Order,
} from '@maktaba/shared';

const API_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ApiErrorDetails = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: ApiErrorDetails,
  ) {
    super(message);
  }

  /** Human readable one-liner for the error, including per-field details. */
  describe(): string {
    const lines = Object.entries(this.details ?? {}).flatMap(([field, messages]) =>
      messages.map((message) => (field === '_' ? message : `${field}: ${message}`)),
    );
    return lines.length ? `${this.message} — ${lines.join(' · ')}` : this.message;
  }
}

/** Keep only a `{ field: string[] }` shaped `details` payload. */
function fieldErrors(details: unknown): ApiErrorDetails | undefined {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return undefined;
  const out: ApiErrorDetails = {};
  for (const [field, messages] of Object.entries(details as Record<string, unknown>)) {
    if (Array.isArray(messages) && messages.length) out[field] = messages.map(String);
  }
  return Object.keys(out).length ? out : undefined;
}

/** Turn an API-relative asset path (e.g. `/uploads/covers/x.png`) into a URL. */
export function assetUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const base = new URL(API_URL, window.location.origin);
  return new URL(url, base).href;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && init?.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(isForm ? {} : { 'content-type': 'application/json' }),
      ...(init?.headers ?? {}),
    },
  });

  // A rejected token ends the session; without this every admin call keeps
  // failing with a bare 401 and the user has no way back to the login form.
  if (res.status === 401 && sendsToken(init?.headers)) unauthorizedHandler?.();

  if (!res.ok) {
    let code = 'HTTP_ERROR';
    let message = `Request failed with status ${res.status}`;
    let details: ApiErrorDetails | undefined;
    try {
      const body = await res.json();
      code = body?.error?.code ?? code;
      message = body?.error?.message ?? message;
      details = fieldErrors(body?.error?.details);
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, code, message, details);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function toQueryString(query: Partial<BookListQuery>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : '';
}

export const api = {
  listBooks: (query: Partial<BookListQuery> = {}) =>
    request<Paginated<Book>>(`/books${toQueryString(query)}`),
  getBook: (idOrSlug: string | number) => request<BookDetail>(`/books/${idOrSlug}`),
  featured: () => request<{ items: Book[] }>('/featured'),
  categories: (locale: string) => request<Category[]>(`/categories?locale=${locale}`),
  createOrder: (input: CreateOrderInput) =>
    request<Order & { totalDisplay: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: number; email: string; name: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  listOrders: (token: string) =>
    request<{ items: Order[] }>('/orders', { headers: { authorization: `Bearer ${token}` } }),
  createBook: (token: string, body: unknown) =>
    request<Book>('/books', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }),
  updateBook: (token: string, id: number, body: unknown) =>
    request<Book>(`/books/${id}`, {
      method: 'PUT',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }),
  deleteBook: (token: string, id: number) =>
    request<void>(`/books/${id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    }),
  uploadCover: (token: string, id: number, file: File) => {
    const body = new FormData();
    body.append('cover', file);
    return request<Book>(`/books/${id}/cover`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body,
    });
  },
  uploadBackCover: (token: string, id: number, file: File) => {
    const body = new FormData();
    body.append('backCover', file);
    return request<Book>(`/books/${id}/back-cover`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body,
    });
  },
  uploadPdf: (token: string, id: number, file: File) => {
    const body = new FormData();
    body.append('pdf', file);
    return request<Book>(`/books/${id}/pdf`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body,
    });
  },
  removeCover: (token: string, id: number) =>
    request<Book>(`/books/${id}/cover`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    }),
  removeBackCover: (token: string, id: number) =>
    request<Book>(`/books/${id}/back-cover`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    }),
  removePdf: (token: string, id: number) =>
    request<Book>(`/books/${id}/pdf`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    }),
};

let unauthorizedHandler: (() => void) | null = null;

/** Called when a request that carried a token is rejected with 401. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

function sendsToken(headers: HeadersInit | undefined): boolean {
  if (!headers) return false;
  if (headers instanceof Headers) return headers.has('authorization');
  if (Array.isArray(headers)) return headers.some(([key]) => key.toLowerCase() === 'authorization');
  return Object.keys(headers).some((key) => key.toLowerCase() === 'authorization');
}

/** The token's `exp` claim in epoch milliseconds, or null when undecodable. */
export function tokenExpiresAt(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const claims = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof claims.exp === 'number' ? claims.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** A malformed or past-expiry token can never authenticate again. */
export function isTokenExpired(token: string): boolean {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt === null || expiresAt <= Date.now();
}
