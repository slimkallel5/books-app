import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  Eye,
  GraduationCap,
  PackageX,
  Plus,
  X,
} from 'lucide-react';
import { formatMoney, type Book } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useCart, useToasts } from '../lib/store';
import { stockTone } from '../lib/stock';
import { assetUrl } from '../lib/api';
import { EASE_OUT } from '../lib/motion';
import { BookCover } from './BookCover';

interface Props {
  book: Book;
  onClose: () => void;
  onRead: (book: Book) => void;
}

const ADDED_FEEDBACK_MS = 1500;

/**
 * Full-screen quick view: a large cover (plus the optional back cover), the
 * price, description and the add/read actions without leaving the catalogue.
 */
export function QuickView({ book, onClose, onRead }: Props) {
  const { t, level } = useI18n();
  const add = useCart((s) => s.add);
  const pushToast = useToasts((s) => s.push);
  const [justAdded, setJustAdded] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const backCover = assetUrl(book.backCoverUrl);
  const tone = stockTone(book.stock);
  const soldOut = tone === 'out';
  const stockLabel = soldOut ? t('outOfStock') : tone === 'low' ? t('lowStock') : t('inStock');

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer.current);
    };
  }, [onClose]);

  const handleAdd = () => {
    add(book);
    pushToast(`${book.title} · ${t('addedToCart')}`, 'success');
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
  };

  return (
    <motion.div
      className="qv"
      role="dialog"
      aria-modal="true"
      aria-label={`${t('quickView')}: ${book.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      <motion.div
        className="qv-shell"
        dir={book.isArabic ? 'rtl' : 'ltr'}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.99 }}
        transition={{ duration: 0.36, ease: EASE_OUT }}
      >
        <header className="qv-head">
          <span className="eyebrow">
            <Eye size={14} aria-hidden="true" />
            {t('quickView')}
          </span>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn qv-close"
            onClick={onClose}
            aria-label={t('cl')}
            title={t('cl')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="qv-body">
          <div className="qv-media">
            <div className="qv-cover">
              <BookCover
                title={book.title}
                color={book.color}
                levelLabel={level(book.level)}
                coverUrl={book.coverUrl}
              />
            </div>
            {backCover && (
              <figure className="qv-back">
                <img src={backCover} alt={t('backCoverImage')} />
                <figcaption>{t('backCoverImage')}</figcaption>
              </figure>
            )}
          </div>

          <div className="qv-info">
            <span className="card-level">
              <GraduationCap size={15} aria-hidden="true" />
              {level(book.level)}
            </span>
            <h2>{book.title}</h2>

            <div className="qv-price">
              <b>{formatMoney(book.finalPriceMillimes)}</b>
              {book.discountPct > 0 && (
                <>
                  <s>{formatMoney(book.priceMillimes)}</s>
                  <span className="tag">
                    {t('off')} −{book.discountPct}%
                  </span>
                </>
              )}
            </div>

            {book.description && <p className="qv-desc">{book.description}</p>}

            <div className="qv-meta">
              <span className={`stock-chip ${tone}`}>{stockLabel}</span>
              {book.pdfUrl && <span className="qv-pill">PDF</span>}
            </div>

            <div className="qv-actions">
              <motion.button
                type="button"
                className={`btn${justAdded ? ' is-added' : ''}`}
                onClick={handleAdd}
                disabled={soldOut}
                whileTap={soldOut ? undefined : { scale: 0.97 }}
              >
                {soldOut ? (
                  <PackageX size={16} aria-hidden="true" />
                ) : justAdded ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Plus size={16} aria-hidden="true" />
                )}
                {soldOut ? t('outOfStock') : justAdded ? t('added') : t('add')}
              </motion.button>
              <button type="button" className="ghost" onClick={() => onRead(book)}>
                <BookOpen size={16} aria-hidden="true" />
                {t('open')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
