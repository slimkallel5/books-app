import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  ShoppingBag,
  Tag,
  User,
  X,
} from 'lucide-react';
import { formatMoney, type Order } from '@maktaba/shared';
import { api, ApiError } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useCart, useUi, cartSubtotal } from '../lib/store';
import { overlay, scaleIn } from '../lib/motion';

interface Props {
  open: boolean;
  onClose: () => void;
}

const EMPTY_FORM = { name: '', phone: '', city: '', address: '', couponCode: '' };

/** Checkout overlay: form → order confirmation, replacing the template's demo flow. */
export function CheckoutOverlay({ open, onClose }: Props) {
  const { t, locale } = useI18n();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const toggleCart = useUi((s) => s.toggleCart);

  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<(Order & { totalDisplay: string }) | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const subtotal = cartSubtotal(lines);

  useEffect(() => {
    if (!open) return;
    setError(null);
    firstFieldRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.createOrder({
        ...form,
        couponCode: form.couponCode || undefined,
        locale,
        items: lines.map((l) => ({ bookId: l.bookId, qty: l.qty })),
      });
      setOrder(created);
      clear();
      toggleCart(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('error'));
    } finally {
      setSubmitting(false);
    }
  };

  const finish = () => {
    setOrder(null);
    setForm(EMPTY_FORM);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ov on"
          id="co"
          role="dialog"
          aria-modal="true"
          aria-label={t('co')}
          variants={overlay}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div
            className="fm modal"
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {order ? (
              <motion.div
                className="checkout-done"
                initial="hidden"
                animate="visible"
                variants={scaleIn}
              >
                <motion.div
                  className="success-check"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                >
                  <CheckCircle2 size={34} aria-hidden="true" />
                </motion.div>
                <h2>
                  {t('thx')} #{order.orderNo}
                </h2>
                <p className="muted">{t('thx2')}</p>
                <div className="order-summary">
                  <div className="summary-row">
                    <span>{t('tot')}</span>
                    <b>{order.totalDisplay ?? formatMoney(order.totalMillimes)}</b>
                  </div>
                </div>
                <button className="btn" onClick={finish}>
                  {t('cl')}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={submit} style={{ display: 'contents' }}>
                <div className="checkout-head">
                  <h2>
                    <ShoppingBag size={20} aria-hidden="true" />
                    {t('co')}
                  </h2>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={onClose}
                    aria-label={t('cl')}
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field span-2">
                    <label htmlFor="co-name">
                      <User size={13} aria-hidden="true" />
                      {t('nm')}
                    </label>
                    <input
                      id="co-name"
                      ref={firstFieldRef}
                      required
                      name="name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="co-phone">
                      <Phone size={13} aria-hidden="true" />
                      {t('ph')}
                    </label>
                    <input
                      id="co-phone"
                      required
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="co-city">
                      <MapPin size={13} aria-hidden="true" />
                      {t('ct')}
                    </label>
                    <input
                      id="co-city"
                      required
                      name="city"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>
                  <div className="field span-2">
                    <label htmlFor="co-address">
                      <MapPin size={13} aria-hidden="true" />
                      {t('ad')}
                    </label>
                    <input
                      id="co-address"
                      required
                      name="address"
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>
                  <div className="field span-2">
                    <label htmlFor="co-coupon">
                      <Tag size={13} aria-hidden="true" />
                      {t('coupon')}
                    </label>
                    <input
                      id="co-coupon"
                      name="couponCode"
                      placeholder="MAKTABA15"
                      value={form.couponCode}
                      onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
                    />
                  </div>
                </div>

                <div className="order-summary">
                  <span className="summary-title">{t('orderSummary')}</span>
                  {lines.map((l) => (
                    <div className="summary-row" key={l.bookId}>
                      <span>
                        {l.title} ×{l.qty}
                      </span>
                      <span>{formatMoney(l.unitPriceMillimes * l.qty)}</span>
                    </div>
                  ))}
                  <div className="summary-row summary-total">
                    <span>{t('tot')}</span>
                    <b>{formatMoney(subtotal)}</b>
                  </div>
                </div>

                {error && (
                  <span className="err" role="alert">
                    <AlertTriangle size={15} aria-hidden="true" />
                    {error}
                  </span>
                )}

                <button className="btn" type="submit" disabled={submitting || lines.length === 0}>
                  {submitting ? (
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={16} aria-hidden="true" />
                  )}
                  {submitting ? t('loading') : t('ok')}
                </button>
                <button type="button" className="ghost" onClick={onClose}>
                  {t('cl')}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
