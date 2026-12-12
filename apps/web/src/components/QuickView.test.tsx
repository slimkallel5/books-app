import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Book } from '@maktaba/shared';
import { QuickView } from './QuickView';

const book: Book = {
  id: 1,
  slug: 'maths-1',
  title: 'Maths 1',
  description: 'A maths book.',
  level: 'g1',
  color: '#b84a62',
  priceMillimes: 10000,
  discountPct: 0,
  finalPriceMillimes: 10000,
  spineW: 30,
  spineH: 130,
  coverUrl: null,
  backCoverUrl: '/uploads/covers/back.png',
  pdfUrl: null,
  isFeatured: false,
  isArabic: false,
  stock: 10,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const noop = () => {};

describe('QuickView', () => {
  it('fills the screen with the book details and the optional back cover', () => {
    render(<QuickView book={book} onClose={noop} onRead={noop} />);

    expect(screen.getByRole('dialog', { name: /quick view: maths 1/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Maths 1' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Back cover image' }).getAttribute('src')).toMatch(
      /\/uploads\/covers\/back\.png$/,
    );
  });
});
