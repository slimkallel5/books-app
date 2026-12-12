import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Eye, GraduationCap, PackageX, Plus } from 'lucide-react';
import { formatMoney, type Book } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useCart, useToasts } from '../lib/store';
import { flyElement, replayClass } from '../lib/animations';
import { springSnappy } from '../lib/motion';
import { stockTone } from '../lib/stock';
import { BookCover } from './BookCover';

interface Props {
  book: Book;
  /** Optional badge, e.g. an offer tag or a ranking number. */
  tag?: { label: string; gold?: boolean };
  showOldPrice?: boolean;
  onOpen?: (book: Book) => void;
  /** Opens the full-screen quick view. Falls back to `onOpen` when omitted. */
  onQuickView?: (book: Book) => void;
  cartButtonRef?: React.RefObject<HTMLButtonElement>;
  /** Stagger delay for cards revealed by a shelf-level selection. */
  enterDelay?: number;
}

const ADDED_FEEDBACK_MS = 1500;

/**
 * A catalogue/featured card. Clicking the mini cover opens the reader; the
 * "add" button animates a small book flying to the cart button.
 */
export function BookCard({
  book,
  tag,
  showOldPrice,
  onOpen,
  onQuickView,
  cartButtonRef,
  enterDelay,
}: Props) {
  const { t, level } = useI18n();
  const add = useCart((s) => s.add);
  const pushToast = useToasts((s) => s.push);
  const [justAdded, setJustAdded] = useState(false);
  const feedbackTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    add(book);
    const cartRect = cartButtonRef?.current?.getBoundingClientRect();
    if (cartRect) {
      flyElement(e.currentTarget.getBoundingClientRect(), cartRect, { color: book.color });
    }
    replayClass(cartButtonRef?.current ?? null, 'bump');
    pushToast(`${book.title} · ${t('addedToCart')}`, 'success');
    setJustAdded(true);
    window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
  };

  const tone = stockTone(book.stock);
  const soldOut = tone === 'out';
  const stockLabel = soldOut ? t('outOfStock') : tone === 'low' ? t('lowStock') : t('inStock');

  return (
    <motion.article
      className={`card${enterDelay !== undefined ? ' card-in' : ''}`}
      dir={book.isArabic ? 'rtl' : undefined}
      style={enterDelay !== undefined ? { animationDelay: `${enterDelay}ms` } : undefined}
      whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
      transition={springSnappy}
    >
      <div className="card-media">
        <button
          type="button"
          className="card-cover"
          data-open={book.id}
          aria-label={`${t('open')} ${book.title}`}
          onClick={() => onOpen?.(book)}
        >
          <BookCover
            title={book.title}
            color={book.color}
            levelLabel={level(book.level)}
            coverUrl={book.coverUrl}
          />
        </button>

        <button
          className="quick-view"
          aria-label={`${t('quickView')}: ${book.title}`}
          onClick={() => (onQuickView ? onQuickView(book) : onOpen?.(book))}
        >
          <Eye size={14} aria-hidden="true" />
          {t('quickView')}
        </button>

        {tag && (
          <span className="tag" style={tag.gold ? { background: 'var(--gold)' } : undefined}>
            {tag.label}
          </span>
        )}
      </div>

      <span className="card-level">
        <GraduationCap size={13} aria-hidden="true" />
        {level(book.level)}
      </span>
      <b className="card-title">{book.title}</b>

      <div className="card-meta">
        <span className="price">
          {formatMoney(book.finalPriceMillimes)}
          {showOldPrice && book.discountPct > 0 && (
            <s style={{ color: 'var(--mut)', fontWeight: 400, marginInlineStart: 6 }}>
              {formatMoney(book.priceMillimes)}
            </s>
          )}
        </span>
        <span className={`stock-chip ${tone}`}>{stockLabel}</span>
      </div>

      <motion.button
        className={`btn card-add${justAdded ? ' is-added' : ''}`}
        onClick={handleAdd}
        disabled={soldOut}
        whileTap={soldOut ? undefined : { scale: 0.96 }}
      >
        {soldOut ? (
          <PackageX size={15} aria-hidden="true" />
        ) : justAdded ? (
          <Check size={15} aria-hidden="true" />
        ) : (
          <Plus size={15} aria-hidden="true" />
        )}
        {soldOut ? t('outOfStock') : justAdded ? t('added') : t('add')}
      </motion.button>
    </motion.article>
  );
}
