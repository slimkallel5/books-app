import { useEffect, useMemo, useRef } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
  Image,
  Layers,
  LibraryBig,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatMoney, LEVELS, slugify, type Book, type Level } from '@maktaba/shared';
import { useI18n } from '../../lib/i18n';
import { assetUrl, type ApiErrorDetails } from '../../lib/api';
import { stockTone } from '../../lib/stock';
import { BookCover } from '../BookCover';
import type { BookFormState } from './types';

interface Props {
  books: Book[];
  total: number;
  loading: boolean;
  query: string;
  onQuery: (value: string) => void;
  levelFilter: Level | 'all';
  onLevelFilter: (value: Level | 'all') => void;
  form: BookFormState;
  onFormChange: (form: BookFormState) => void;
  editingId: number | null;
  busy: boolean;
  error: string | null;
  fieldErrors: ApiErrorDetails | null;
  confirmingId: number | null;
  onConfirmingId: (id: number | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  onEdit: (book: Book) => void;
  onDelete: (id: number) => void;
  onCancel: () => void;
}

export function AdminCatalogue({
  books,
  total,
  loading,
  query,
  onQuery,
  levelFilter,
  onLevelFilter,
  form,
  onFormChange,
  editingId,
  busy,
  error,
  fieldErrors,
  confirmingId,
  onConfirmingId,
  onSubmit,
  onEdit,
  onDelete,
  onCancel,
}: Props) {
  const { t, level } = useI18n();
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (editingId) titleRef.current?.focus();
  }, [editingId]);

  const finalPrice = Math.round((form.price * 1000 * (100 - form.discountPct)) / 100);
  const tone = useMemo(() => stockTone(form.stock), [form.stock]);
  const localCover = useMemo(
    () => (form.coverFile ? URL.createObjectURL(form.coverFile) : null),
    [form.coverFile],
  );
  const localBackCover = useMemo(
    () => (form.backCoverFile ? URL.createObjectURL(form.backCoverFile) : null),
    [form.backCoverFile],
  );
  useEffect(() => () => {
    if (localCover) URL.revokeObjectURL(localCover);
  }, [localCover]);
  useEffect(() => () => {
    if (localBackCover) URL.revokeObjectURL(localBackCover);
  }, [localBackCover]);
  const previewCover = localCover ?? form.coverUrl;
  const previewBackCover = localBackCover ?? assetUrl(form.backCoverUrl);
  const pdfHref = assetUrl(form.pdfUrl);

  const errorFor = (field: string) => fieldErrors?.[field]?.join(' ');

  const changeTitle = (value: string) => {
    const next = { ...form, title: value };
    // Only follow the title while the slug is still the auto-generated one.
    if (!editingId && (!form.slug || form.slug === slugify(form.title))) {
      next.slug = slugify(value);
    }
    onFormChange(next);
  };

  const startNew = () => {
    onCancel();
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => titleRef.current?.focus(), 250);
  };

  return (
    <div className="admin-grid">
      <div className="panel">
        <div className="panel-head">
          <h2>
            <LibraryBig size={18} aria-hidden="true" />
            {t('catalogue')}
            <span className="count-chip">
              <b>{total}</b> {t('books')}
            </span>
          </h2>
          <button className="btn" onClick={startNew}>
            <Plus size={15} aria-hidden="true" />
            {t('newBook')}
          </button>
        </div>

        <div className="panel-body" style={{ paddingBottom: 0 }}>
          <div className="panel-tools" style={{ marginBottom: 14 }}>
            <div className="search-wrap">
              <Search size={16} aria-hidden="true" />
              <label className="sr-only" htmlFor="admin-book-q">
                {t('search')}
              </label>
              <input
                id="admin-book-q"
                placeholder={t('search')}
                value={query}
                onChange={(e) => onQuery(e.target.value)}
              />
              {query && (
                <button className="search-clear" onClick={() => onQuery('')} aria-label={t('clear')}>
                  <X size={12} aria-hidden="true" />
                </button>
              )}
            </div>
            <label className="filter-wrap" htmlFor="admin-book-level">
              <GraduationCap size={15} aria-hidden="true" />
              <span className="sr-only">{t('bookLevel')}</span>
              <select
                id="admin-book-level"
                value={levelFilter}
                onChange={(e) => onLevelFilter(e.target.value as Level | 'all')}
              >
                <option value="all">{t('all')}</option>
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {level(lvl)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table admin-books-table">
            <thead>
              <tr>
                <th>{t('bookTitle')}</th>
                <th>{t('bookLevel')}</th>
                <th>{t('bookPrice')}</th>
                <th>{t('stock')}</th>
                <th aria-label={t('featured')}>★</th>
                <th style={{ textAlign: 'end' }}>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`skeleton-${i}`}>
                    <td colSpan={6}>
                      <div className="skeleton" style={{ height: 34 }} />
                    </td>
                  </tr>
                ))}

              {!loading &&
                books.map((book) => {
                  const bookTone = stockTone(book.stock);
                  const stockLabel =
                    bookTone === 'out'
                      ? t('outOfStock')
                      : bookTone === 'low'
                        ? t('lowStock')
                        : t('inStock');
                  return (
                    <tr key={book.id}>
                      <td>
                        <div className="book-cell">
                          <span
                            className="book-swatch"
                            style={{ ['--c' as string]: book.color }}
                            aria-hidden="true"
                          />
                          <span>
                            <b title={book.title}>{book.title}</b>
                            <small>{book.slug}</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="level-chip">{level(book.level)}</span>
                      </td>
                      <td>
                        <b className="money">{formatMoney(book.finalPriceMillimes)}</b>
                        {book.discountPct > 0 && (
                          <small className="muted" style={{ display: 'block' }}>
                            −{book.discountPct}%
                          </small>
                        )}
                      </td>
                      <td>
                        <span className={`stock-chip ${bookTone}`}>
                          {stockLabel} · {book.stock}
                        </span>
                      </td>
                      <td>
                        {book.isFeatured ? (
                          <Star size={15} className="star-on" aria-label={t('featured')} />
                        ) : (
                          <span className="muted" aria-hidden="true">
                            —
                          </span>
                        )}
                      </td>
                      <td>
                        {confirmingId === book.id ? (
                          <div className="row-actions">
                            <span className="confirm-row">{t('delete')}?</span>
                            <button
                              className="row-btn danger"
                              onClick={() => onDelete(book.id)}
                              aria-label={t('confirmDelete')}
                            >
                              <Check size={15} aria-hidden="true" />
                            </button>
                            <button
                              className="row-btn"
                              onClick={() => onConfirmingId(null)}
                              aria-label={t('cancel')}
                            >
                              <X size={15} aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div className="row-actions">
                            <button
                              className="row-btn"
                              onClick={() => onEdit(book)}
                              aria-label={`${t('edit')} ${book.title}`}
                              title={t('edit')}
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </button>
                            <button
                              className="row-btn danger"
                              onClick={() => onConfirmingId(book.id)}
                              aria-label={`${t('delete')} ${book.title}`}
                              title={t('delete')}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

              {!loading && books.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <Search size={22} aria-hidden="true" />
                      </div>
                      <b>{t('none')}</b>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <form className="fm wide admin-form-card" ref={formRef} onSubmit={onSubmit}>
        <div className="checkout-head">
          <h2>
            <Sparkles size={18} aria-hidden="true" />
            {editingId ? t('editBook') : t('newBook')}
          </h2>
          {editingId && (
            <button type="button" className="ghost" onClick={onCancel}>
              <X size={14} aria-hidden="true" />
              {t('cancel')}
            </button>
          )}
        </div>

        <div className="book-preview" dir={form.isArabic ? 'rtl' : 'ltr'}>
          <div className="preview-cover" aria-hidden="true">
            <BookCover
              title={form.title || '—'}
              color={form.color}
              levelLabel={level(form.level)}
              coverUrl={previewCover}
            />
          </div>
          <div>
            <b>{form.title || '—'}</b>
            <small>{level(form.level)}</small>
            <span className="price">{formatMoney(finalPrice)}</span>
            <span className={`stock-chip ${tone}`}>
              {tone === 'out' ? t('outOfStock') : tone === 'low' ? t('lowStock') : t('inStock')}
            </span>
          </div>
        </div>

        <div className="form-grid">
          <div className="field span-2">
            <label htmlFor="book-title">
              <BookTitleIcon />
              {t('bookTitle')}
            </label>
            <input
              id="book-title"
              ref={titleRef}
              value={form.title}
              onChange={(e) => changeTitle(e.target.value)}
              required
            />
            <FieldError message={errorFor('title')} />
          </div>

          <div className="field">
            <label htmlFor="book-slug">Slug</label>
            <input
              id="book-slug"
              value={form.slug}
              onChange={(e) =>
                onFormChange({ ...form, slug: slugify(e.target.value, { trim: false }) })
              }
              required
              pattern="[a-z0-9-]+"
              title="Lowercase letters, digits and dashes"
            />
            <small className="asset-hint">Lowercase letters, digits and dashes.</small>
            <FieldError message={errorFor('slug')} />
          </div>

          <div className="field">
            <label htmlFor="book-level">
              <Layers size={13} aria-hidden="true" />
              {t('bookLevel')}
            </label>
            <select
              id="book-level"
              value={form.level}
              onChange={(e) => onFormChange({ ...form, level: e.target.value as Level })}
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {level(lvl)}
                </option>
              ))}
            </select>
            <FieldError message={errorFor('level')} />
          </div>

          <div className="field">
            <label htmlFor="book-price">
              <ShoppingBag size={13} aria-hidden="true" />
              {t('bookPrice')} (DT)
            </label>
            <input
              id="book-price"
              type="number"
              step="0.1"
              min="0"
              value={form.price}
              onChange={(e) => onFormChange({ ...form, price: Number(e.target.value) })}
              required
            />
            <FieldError message={errorFor('priceMillimes')} />
          </div>

          <div className="field">
            <label htmlFor="book-discount">Discount %</label>
            <input
              id="book-discount"
              type="number"
              min="0"
              max="90"
              value={form.discountPct}
              onChange={(e) => onFormChange({ ...form, discountPct: Number(e.target.value) })}
            />
            <FieldError message={errorFor('discountPct')} />
          </div>

          <div className="field">
            <label htmlFor="book-stock">
              <LibraryBig size={13} aria-hidden="true" />
              {t('stock')}
            </label>
            <input
              id="book-stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => onFormChange({ ...form, stock: Number(e.target.value) })}
            />
            <FieldError message={errorFor('stock')} />
          </div>

          <div className="field">
            <label htmlFor="book-color">
              <Image size={13} aria-hidden="true" />
              Colour
            </label>
            <input
              id="book-color"
              type="color"
              value={form.color}
              onChange={(e) => onFormChange({ ...form, color: e.target.value })}
            />
            <FieldError message={errorFor('color')} />
          </div>

          <div className="field span-2">
            <label htmlFor="book-cover-file">
              <Image size={13} aria-hidden="true" />
              {t('coverImage')}
            </label>
            <div className="asset-upload">
              <label className="file-pick" htmlFor="book-cover-file">
                <Upload size={15} aria-hidden="true" />
                <span>{form.coverFile?.name ?? t('chooseImage')}</span>
                <input
                  key={form.coverFile ? 'cover-set' : 'cover-empty'}
                  id="book-cover-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={(e) =>
                    onFormChange({ ...form, coverFile: e.target.files?.[0] ?? null })
                  }
                />
              </label>
              {form.coverFile && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onFormChange({ ...form, coverFile: null })}
                >
                  <X size={13} aria-hidden="true" />
                  {t('removeFile')}
                </button>
              )}
            </div>
            <small className="asset-hint">{t('uploadHint')}</small>
          </div>

          <div className="field span-2">
            <label htmlFor="book-back-cover-file">
              <Image size={13} aria-hidden="true" />
              {t('backCoverImage')}
            </label>
            <div className="asset-upload">
              <label className="file-pick" htmlFor="book-back-cover-file">
                <Upload size={15} aria-hidden="true" />
                <span>{form.backCoverFile?.name ?? t('chooseBackCover')}</span>
                <input
                  key={form.backCoverFile ? 'back-cover-set' : 'back-cover-empty'}
                  id="book-back-cover-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={(e) =>
                    onFormChange({ ...form, backCoverFile: e.target.files?.[0] ?? null })
                  }
                />
              </label>
              {form.backCoverFile && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onFormChange({ ...form, backCoverFile: null })}
                >
                  <X size={13} aria-hidden="true" />
                  {t('removeFile')}
                </button>
              )}
              {!form.backCoverFile && form.backCoverUrl && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onFormChange({ ...form, backCoverUrl: null })}
                >
                  <X size={13} aria-hidden="true" />
                  {t('removeFile')}
                </button>
              )}
              {previewBackCover && (
                <img className="asset-thumb" src={previewBackCover} alt="" />
              )}
            </div>
            <small className="asset-hint">{t('uploadHint')}</small>
          </div>

          <div className="field span-2">
            <label htmlFor="book-pdf-file">
              <FileText size={13} aria-hidden="true" />
              {t('bookPdf')}
            </label>
            <div className="asset-upload">
              <label className="file-pick" htmlFor="book-pdf-file">
                <Upload size={15} aria-hidden="true" />
                <span>{form.pdfFile?.name ?? t('choosePdf')}</span>
                <input
                  key={form.pdfFile ? 'pdf-set' : 'pdf-empty'}
                  id="book-pdf-file"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) =>
                    onFormChange({ ...form, pdfFile: e.target.files?.[0] ?? null })
                  }
                />
              </label>
              {form.pdfFile && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onFormChange({ ...form, pdfFile: null })}
                >
                  <X size={13} aria-hidden="true" />
                  {t('removeFile')}
                </button>
              )}
              {pdfHref && !form.pdfFile && (
                <a className="asset-link" href={pdfHref} target="_blank" rel="noreferrer">
                  <ExternalLink size={13} aria-hidden="true" />
                  {t('viewPdf')}
                </a>
              )}
            </div>
            <small className="asset-hint">{t('uploadHint')}</small>
          </div>

          <div className="field span-2">
            <label htmlFor="book-description">{t('bookDescription')}</label>
            <textarea
              id="book-description"
              value={form.description}
              onChange={(e) => onFormChange({ ...form, description: e.target.value })}
            />
            <FieldError message={errorFor('description')} />
          </div>

          <div className="field">
            <label htmlFor="book-spine-w">Spine W</label>
            <input
              id="book-spine-w"
              type="number"
              min="8"
              max="120"
              value={form.spineW}
              onChange={(e) => onFormChange({ ...form, spineW: Number(e.target.value) })}
            />
            <FieldError message={errorFor('spineW')} />
          </div>

          <div className="field">
            <label htmlFor="book-spine-h">Spine H</label>
            <input
              id="book-spine-h"
              type="number"
              min="40"
              max="320"
              value={form.spineH}
              onChange={(e) => onFormChange({ ...form, spineH: Number(e.target.value) })}
            />
            <FieldError message={errorFor('spineH')} />
          </div>
        </div>

        <label className="check-row" htmlFor="book-featured">
          <input
            id="book-featured"
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => onFormChange({ ...form, isFeatured: e.target.checked })}
          />
          <span className="switch" aria-hidden="true" />
          {t('featured')}
        </label>

        <label className="check-row" htmlFor="book-arabic">
          <input
            id="book-arabic"
            type="checkbox"
            checked={form.isArabic}
            onChange={(e) => onFormChange({ ...form, isArabic: e.target.checked })}
          />
          <span className="switch" aria-hidden="true" />
          {t('arabicBook')}
        </label>

        {error && (
          <span className="err" role="alert">
            {error}
          </span>
        )}

        <div className="form-actions">
          <button className="btn" type="submit" disabled={busy}>
            <Check size={16} aria-hidden="true" />
            {busy ? t('loading') : t('save')}
          </button>
          <button type="button" className="ghost" onClick={onCancel}>
            {t('cancel')}
          </button>
        </div>
      </form>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <small className="field-error" role="alert">
      {message}
    </small>
  );
}

function BookTitleIcon() {
  return <LibraryBig size={13} aria-hidden="true" />;
}
