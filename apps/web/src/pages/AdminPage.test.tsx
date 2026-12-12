import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminPage } from './AdminPage';
import { AdminLoginPage } from './AdminLoginPage';
import { RequireAdmin } from '../App';
import { api } from '../lib/api';
import { useAuth } from '../lib/store';
import { useAdminDraft } from '../lib/adminDraft';
import { EMPTY_BOOK_FORM } from '../components/admin/types';

const b64url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const tokenWithExp = (expSeconds: number) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: 1, exp: expSeconds })}.signature`;

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;
const oneHourAgo = () => Math.floor(Date.now() / 1000) - 3600;

const user = { id: 1, email: 'admin@maktaba.local', name: 'Admin' };

function renderAdmin() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin']}>
        <AdminPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  useAdminDraft.getState().clear();
  useAuth.setState({ token: 'token', user });
  vi.spyOn(api, 'listBooks').mockResolvedValue({
    items: [],
    page: 1,
    limit: 60,
    total: 0,
    totalPages: 1,
  });
  vi.spyOn(api, 'listOrders').mockResolvedValue({ items: [] });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminPage drafts', () => {
  it('restores the tab and form left behind by a token expiry', async () => {
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: null,
      form: {
        ...EMPTY_BOOK_FORM,
        title: 'الوسام في قواعد اللغة سنة 4',
        slug: 'alwsam-fy-qwaad-allgha-sna-4',
      },
    });

    renderAdmin();

    expect(
      await screen.findByDisplayValue('الوسام في قواعد اللغة سنة 4'),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue('alwsam-fy-qwaad-allgha-sna-4')).toBeInTheDocument();
  });

  it('mirrors edits into the draft before they are saved', async () => {
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: null,
      form: EMPTY_BOOK_FORM,
    });

    renderAdmin();

    const title = await screen.findByLabelText('Title');
    await userEvent.type(title, 'Draft title');

    await waitFor(() => expect(useAdminDraft.getState().form.title).toBe('Draft title'));
  });

  it('returns to the restored draft after signing in again', async () => {
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: null,
      form: {
        ...EMPTY_BOOK_FORM,
        title: 'الوسام في قواعد اللغة سنة 4',
        slug: 'alwsam-fy-qwaad-allgha-sna-4',
      },
    });
    useAuth.setState({ token: tokenWithExp(oneHourAgo()), user });
    vi.spyOn(api, 'login').mockResolvedValue({ token: tokenWithExp(inOneHour()), user });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminPage />
                </RequireAdmin>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const password = await screen.findByLabelText('Password');
    await userEvent.type(password, 'admin12345');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByDisplayValue('الوسام في قواعد اللغة سنة 4'),
    ).toBeInTheDocument();
  });
});
