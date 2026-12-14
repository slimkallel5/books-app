import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { BookDetail } from '@maktaba/shared';
import { BookReader } from './BookReader';

const book: BookDetail = {
  id: 11,
  slug: 'arabic-1',
  title: 'الرياضيات 1',
  level: 'g1',
  color: '#c2542d',
  priceMillimes: 10000,
  discountPct: 0,
  finalPriceMillimes: 10000,
  spineW: 30,
  spineH: 130,
  coverUrl: null,
  backCoverUrl: null,
  pdfUrl: null,
  description: '',
  isFeatured: false,
  isArabic: true,
  stock: 10,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  pages: [
    { id: 1, bookId: 11, spreadIndex: 0, pageIndex: 0, title: 'البداية', body: 'نص' },
    { id: 2, bookId: 11, spreadIndex: 1, pageIndex: 0, title: 'الأفكار', body: 'نص' },
  ],
};

describe('BookReader', () => {
  it('mirrors the leaves for an Arabic book', () => {
    const { container } = render(<BookReader book={book} onClose={() => {}} />);
    const el = container.querySelector('#book');
    expect(el).toHaveClass('rtl');
    expect(el).toHaveAttribute('dir', 'rtl');
  });

  it('keeps a non-Arabic book left-to-right', () => {
    const { container } = render(
      <BookReader book={{ ...book, isArabic: false }} onClose={() => {}} />,
    );
    expect(container.querySelector('#book')).not.toHaveClass('rtl');
  });

  it('offers a fullscreen control', () => {
    render(<BookReader book={book} onClose={() => {}} />);
    expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument();
  });
});
