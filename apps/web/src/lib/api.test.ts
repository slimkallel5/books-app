import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './api';

const validationBody = {
  error: {
    code: 'BAD_REQUEST',
    message: 'Validation failed',
    details: { slug: ['Use lowercase letters, digits and dashes only'] },
  },
};

function respondWith(body: unknown, status = 400) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApiError', () => {
  it('keeps the field details returned by the API', async () => {
    respondWith(validationBody);

    const error = await api.createBook('token', { slug: 'Maths 1' }).catch((err) => err);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.details).toEqual({ slug: ['Use lowercase letters, digits and dashes only'] });
    expect(error.describe()).toBe(
      'Validation failed — slug: Use lowercase letters, digits and dashes only',
    );
  });

  it('ignores a details payload that is not field-keyed', async () => {
    respondWith({ error: { code: 'CONFLICT', message: 'Resource already exists', details: 42 } }, 409);

    const error = await api.createBook('token', {}).catch((err) => err);

    expect(error.details).toBeUndefined();
    expect(error.describe()).toBe('Resource already exists');
  });
});
