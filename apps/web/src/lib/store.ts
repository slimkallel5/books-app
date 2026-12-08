import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book, Locale } from '@maktaba/shared';
import { DEFAULT_LOCALE, isLocale } from '@maktaba/shared';

export interface CartLine {
  bookId: number;
  qty: number;
  title: string;
  color: string;
  unitPriceMillimes: number;
}

interface CartState {
  lines: CartLine[];
  add: (book: Book, qty?: number) => void;
  increment: (bookId: number) => void;
  decrement: (bookId: number) => void;
  remove: (bookId: number) => void;
  clear: () => void;
}

/** Cart persisted to localStorage, mirroring the template's behaviour. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (book, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.bookId === book.id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.bookId === book.id ? { ...l, qty: l.qty + qty } : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                bookId: book.id,
                qty,
                title: book.title,
                color: book.color,
                unitPriceMillimes: book.finalPriceMillimes,
              },
            ],
          };
        }),
      increment: (bookId) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.bookId === bookId ? { ...l, qty: l.qty + 1 } : l)),
        })),
      decrement: (bookId) =>
        set((state) => ({
          lines: state.lines
            .map((l) => (l.bookId === bookId ? { ...l, qty: l.qty - 1 } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (bookId) => set((state) => ({ lines: state.lines.filter((l) => l.bookId !== bookId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'maktaba-cart' },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + l.qty * l.unitPriceMillimes, 0);

export type ToastTone = 'default' | 'success' | 'error';

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastState {
  toasts: Toast[];
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}

let toastSeq = 0;

/** Transient feedback for cart and admin actions. */
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (message, tone = 'default') =>
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id: ++toastSeq, message, tone }] })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

interface UiState {
  locale: Locale;
  theme: 'light' | 'dark' | 'system';
  cartOpen: boolean;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleCart: (open?: boolean) => void;
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      theme: 'system',
      cartOpen: false,
      setLocale: (locale) => set({ locale: isLocale(locale) ? locale : DEFAULT_LOCALE }),
      setTheme: (theme) => set({ theme }),
      toggleCart: (open) => set((s) => ({ cartOpen: open ?? !s.cartOpen })),
    }),
    {
      name: 'maktaba-ui',
      partialize: (s) => ({ locale: s.locale, theme: s.theme }),
      // Guard against a stale or corrupted persisted locale, which would
      // otherwise leave `MESSAGES[locale]` undefined and blank the whole app.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<UiState>;
        return {
          ...current,
          ...saved,
          locale: isLocale(saved.locale) ? saved.locale : DEFAULT_LOCALE,
        };
      },
    },
  ),
);

interface AuthState {
  token: string | null;
  user: { id: number; email: string; name: string } | null;
  /** True when the API rejected the stored token, so the login page can explain. */
  sessionExpired: boolean;
  setAuth: (token: string, user: { id: number; email: string; name: string }) => void;
  logout: () => void;
  expireSession: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      sessionExpired: false,
      setAuth: (token, user) => set({ token, user, sessionExpired: false }),
      logout: () => set({ token: null, user: null, sessionExpired: false }),
      expireSession: () => set({ token: null, user: null, sessionExpired: true }),
    }),
    {
      name: 'maktaba-auth',
      partialize: (s) => ({ token: s.token, user: s.user }),
    },
  ),
);
