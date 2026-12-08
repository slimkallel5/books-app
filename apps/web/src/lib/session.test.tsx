import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { isTokenExpired, setUnauthorizedHandler, tokenExpiresAt, api } from './api';
import { useAuth, useUi } from './store';
import { AdminLoginPage } from '../pages/AdminLoginPage';

const b64url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Minimal JWT-shaped string: only the payload matters to the client. */
const tokenWithExp = (expSeconds: number) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: 1, exp: expSeconds })}.signature`;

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

describe('token expiry', () => {
  it('reads the exp claim in milliseconds', () => {
    expect(tokenExpiresAt(tokenWithExp(1_800_000_000))).toBe(1_800_000_000_000);
  });

  it('treats a past exp and an undecodable token as expired', () => {
    expect(isTokenExpired(tokenWithExp(Math.floor(Date.now() / 1000) - 60))).toBe(true);
    expect(isTokenExpired(tokenWithExp(Math.floor(Date.now() / 1000) + 60))).toBe(false);
    expect(isTokenExpired('not-a-jwt')).toBe(true);
  });
});

describe('401 handling', () => {
  it('ends the session when an authenticated request is rejected', async () => {
    respondWith(unauthorized, 401);
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    await api.listOrders('stale-token').catch(() => {});

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('leaves the session alone when a sign-in attempt is rejected', async () => {
    respondWith({ error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } }, 401);
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    await api.login('admin@maktaba.local', 'wrong-password').catch(() => {});

    expect(handler).not.toHaveBeenCalled();
  });
});

describe('auth store', () => {
  beforeEach(() => {
    useAuth.setState({ token: null, user: null, sessionExpired: false });
  });

  it('clears the token and flags the session as expired', () => {
    useAuth.getState().setAuth('token', { id: 1, email: 'admin@maktaba.local', name: 'Admin' });

    useAuth.getState().expireSession();

    expect(useAuth.getState()).toMatchObject({ token: null, user: null, sessionExpired: true });
  });

  it('clears the flag on a new sign-in and on logout', () => {
    useAuth.getState().expireSession();
    useAuth.getState().setAuth('token', { id: 1, email: 'admin@maktaba.local', name: 'Admin' });
    expect(useAuth.getState().sessionExpired).toBe(false);

    useAuth.getState().expireSession();
    useAuth.getState().logout();
    expect(useAuth.getState().sessionExpired).toBe(false);
  });
});

describe('login page', () => {
  beforeEach(() => {
    useUi.setState({ locale: 'en' });
    useAuth.setState({ token: null, user: null, sessionExpired: false });
  });

  it('explains an expired session', () => {
    useAuth.setState({ sessionExpired: true });

    render(
      <MemoryRouter>
        <AdminLoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Your session expired. Please sign in again.')).toBeInTheDocument();
  });

  it('stays quiet after a deliberate sign-out', () => {
    render(
      <MemoryRouter>
        <AdminLoginPage />
      </MemoryRouter>,
    );

    expect(screen.queryByText(/session expired/i)).not.toBeInTheDocument();
  });
});
