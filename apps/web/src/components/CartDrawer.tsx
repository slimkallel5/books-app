import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatMoney } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useCart, useUi, cartCount, cartSubtotal } from '../lib/store';
import { prefersReducedMotion } from '../lib/animations';
import { EASE_IN_OUT, listItem, overlay, springSoft } from '../lib/motion';

interface Props {
  onCheckout: () => void;
}

/** Slide-in cart, equivalent to the template's `#dr` drawer. */
export function CartDrawer({ onCheckout }: Props) {
  const { t, dir } = useI18n();
  const open = useUi((s) => s.cartOpen);
  const toggleCart = useUi((s) => s.toggleCart);
  const lines = useCart((s) => s.lines);
  const increment = useCart((s) => s.increment);
  const decrement = useCart((s) => s.decrement);
  const remove = useCart((s) => s.remove);
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = cartSubtotal(lines);
  const count = cartCount(lines);
  const offscreen = dir === 'rtl' ? '-105%' : '105%';

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleCart(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, toggleCart]);

  const browseShelves = () => {
    toggleCart(false);
    document.querySelector('#catalogue')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="dr-backdrop"
            variants={overlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => toggleCart(false)}
          />
          <motion.aside
            className="dr"
            id="dr"
            role="dialog"
            aria-modal="true"
            aria-label={t('cart')}
            initial={{ x: offscreen }}
            animate={{ x: 0, transition: springSoft }}
            exit={{ x: offscreen, transition: { duration: 0.24, ease: EASE_IN_OUT } }}
          >
            <div className="dr-head">
              <h2>
                <ShoppingBag size={20} aria-hidden="true" />
                {t('cart')}
                <span className="count-chip">
                  {count} {count === 1 ? t('item') : t('items')}
                </span>
              </h2>
              <button
                className="icon-btn"
                ref={closeRef}
                onClick={() => toggleCart(false)}
                aria-label={t('cl')}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="dr-empty">
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <ShoppingBag size={24} aria-hidden="true" />
                  </div>
                  <b>{t('emp')}</b>
                  <button className="btn" onClick={browseShelves}>
                    {t('cta')}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <motion.ul className="dr-list" layout>
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <motion.li
                        layout
                        className="it"
                        key={line.bookId}
                        variants={listItem}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                      >
                        <div
                          className="mini"
                          style={{ ['--c' as string]: line.color }}
                          aria-hidden="true"
                        />
                        <div>
                          <b>{line.title}</b>
                          <span className="price">{formatMoney(line.unitPriceMillimes)}</span>
                        </div>
                        <div className="q">
                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => decrement(line.bookId)}
                            aria-label={t('qty') + ' −'}
                          >
                            <Minus size={13} aria-hidden="true" />
                          </motion.button>
                          <span aria-live="polite">{line.qty}</span>
                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => increment(line.bookId)}
                            aria-label={t('qty') + ' +'}
                          >
                            <Plus size={13} aria-hidden="true" />
                          </motion.button>
                        </div>
                        <button
                          className="it-remove"
                          onClick={() => remove(line.bookId)}
                          aria-label={`${t('delete')} ${line.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>

                <div className="dr-foot">
                  <div className="dr-total">
                    <span>{t('tot')}</span>
                    <b>{formatMoney(total)}</b>
                  </div>
                  <motion.button
                    className="btn"
                    data-co
                    onClick={onCheckout}
                    whileTap={{ scale: 0.97 }}
                  >
                    {t('co')}
                    <ArrowRight size={16} aria-hidden="true" />
                  </motion.button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
