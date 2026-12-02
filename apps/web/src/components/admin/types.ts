import type { Level } from '@maktaba/shared';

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
  stock: number;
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
  stock: 100,
};
