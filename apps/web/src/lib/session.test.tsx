import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { isTokenExpired, setUnauthorizedHandler, tokenExpiresAt, api } from './api';
import { useAuth } from './store';
import { RequireAdmin } from '../App';

const b64url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Minimal JWT-shaped string: only the payload matters to the client. */
const tokenWithExp = (expSeconds: number) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: 1, exp: expSeconds })}.signature`;

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;
const oneHourAgo = () => Math.floor(Date.now() / 1000) - 3600;

const respondWith = (body: unknown, status: number) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );

const unauthorized = {
  error: { code: 'TOKEN_EXPIRED', message: 'Session expired, please sign in again' },
};

afterEach(() => {
  vi.unstubAllGlobals();
  setUnauthorizedHandler(null);
});

beforeEach(() => {
  useAuth.setState({ token: null, user: null });
});

describe('token expiry', () => {
  it('reads the exp claim in milliseconds', () => {
    expect(tokenExpiresAt(tokenWithExp(1_800_000_000))).toBe(1_800_000_000_000);
  });

  it('treats a past exp and an undecodable token as expired', () => {
    expect(isTokenExpired(tokenWithExp(oneHourAgo()))).toBe(true);
    expect(isTokenExpired(tokenWithExp(inOneHour()))).toBe(false);
    expect(isTokenExpired('not-a-jwt')).toBe(true);
  });
});

describe('401 handling', () => {
  it('drops the session when an authenticated request is rejected', async () => {
    respondWith(unauthorized, 401);
    setUnauthorizedHandler(() => useAuth.getState().logout());
    useAuth.getState().setAuth('stale-token', { id: 1, email: 'admin@maktaba.local', name: 'A' });

    await api.listOrders('stale-token').catch(() => {});

    expect(useAuth.getState().token).toBeNull();
    expect(useAuth.getState().user).toBeNull();
  });

  it('leaves the session alone when a sign-in attempt is rejected', async () => {
    respondWith({ error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } }, 401);
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    await api.login('admin@maktaba.local', 'wrong-password').catch(() => {});

    expect(handler).not.toHaveBeenCalled();
  });
});

describe('admin route guard', () => {
  const renderAdmin = () =>
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <p>dashboard</p>
              </RequireAdmin>
            }
          />
          <Route path="/admin/login" element={<p>login page</p>} />
        </Routes>
      </MemoryRouter>,
    );

  it('sends an expired session back to the login page', () => {
    useAuth.getState().setAuth(tokenWithExp(oneHourAgo()), {
      id: 1,
      email: 'admin@maktaba.local',
      name: 'A',
    });

    renderAdmin();

    expect(screen.getByText('login page')).toBeInTheDocument();
    expect(screen.queryByText('dashboard')).not.toBeInTheDocument();
    expect(useAuth.getState().token).toBeNull();
  });

  it('keeps a valid session on the dashboard', () => {
    useAuth.getState().setAuth(tokenWithExp(inOneHour()), {
      id: 1,
      email: 'admin@maktaba.local',
      name: 'A',
    });

    renderAdmin();

    expect(screen.getByText('dashboard')).toBeInTheDocument();
  });

  it('shows no error message when the session is dropped', async () => {
    respondWith(unauthorized, 401);
    setUnauthorizedHandler(() => useAuth.getState().logout());
    useAuth.getState().setAuth(tokenWithExp(inOneHour()), {
      id: 1,
      email: 'admin@maktaba.local',
      name: 'A',
    });

    renderAdmin();
    await act(async () => {
      await api.listOrders('stale-token').catch(() => {});
    });

    await waitFor(() => expect(screen.getByText('login page')).toBeInTheDocument());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
