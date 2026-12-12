import type { Level } from '@maktaba/shared';

export type AdminTab = 'overview' | 'catalogue' | 'orders';

export interface BookFormState {
  slug: string;
  title: string;
  level: Level;
  color: string;
  price: number;
  discountPct: number;
  spineW: number;
  spineH: number;
  description: string;
  isFeatured: boolean;
  isArabic: boolean;
  stock: number;
  coverUrl: string | null;
  backCoverUrl: string | null;
  pdfUrl: string | null;
  coverFile: File | null;
  backCoverFile: File | null;
  pdfFile: File | null;
}

export const EMPTY_BOOK_FORM: BookFormState = {
  slug: '',
  title: '',
  level: 'g1',
  color: '#c2542d',
  price: 10,
  discountPct: 0,
  spineW: 30,
  spineH: 130,
  description: '',
  isFeatured: false,
  isArabic: false,
  stock: 100,
  coverUrl: null,
  backCoverUrl: null,
  pdfUrl: null,
  coverFile: null,
  backCoverFile: null,
  pdfFile: null,
};
