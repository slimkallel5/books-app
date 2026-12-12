import { Fragment, useEffect, useState } from 'react';
import {
  ChevronDown,
  MapPin,
  Phone,
  ReceiptText,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import {
  formatMoney,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
} from '@maktaba/shared';
import { useI18n } from '../../lib/i18n';

interface Props {
  orders: Order[];
  loading: boolean;
  query: string;
  onQuery: (value: string) => void;
  status: OrderStatus | 'all';
  onStatus: (value: OrderStatus | 'all') => void;
}

const dateFormat = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export function AdminOrders({ orders, loading, query, onQuery, status, onStatus }: Props) {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const customerOrder = orders.find((order) => order.id === customerId) ?? null;

  useEffect(() => {
    if (!customerOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCustomerId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [customerOrder]);

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>
          <ReceiptText size={18} aria-hidden="true" />
          {t('orders')}
          <span className="count-chip">
            <b>{orders.length}</b>
          </span>
        </h2>

        <div className="panel-tools">
          <div className="search-wrap">
            <Search size={16} aria-hidden="true" />
            <label className="sr-only" htmlFor="admin-order-q">
              {t('searchOrders')}
            </label>
            <input
              id="admin-order-q"
              placeholder={t('searchOrders')}
              value={query}
              onChange={(e) => onQuery(e.target.value)}
            />
            {query && (
              <button className="search-clear" onClick={() => onQuery('')} aria-label={t('clear')}>
                <X size={12} aria-hidden="true" />
              </button>
            )}
          </div>
          <label className="filter-wrap" htmlFor="admin-order-status">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span className="sr-only">{t('status')}</span>
            <select
              id="admin-order-status"
              value={status}
              onChange={(e) => onStatus(e.target.value as OrderStatus | 'all')}
            >
              <option value="all">{t('allStatuses')}</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(s)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table admin-orders-table">
          <thead>
            <tr>
              <th>#</th>
              <th>{t('customer')}</th>
              <th>{t('items')}</th>
              <th>{t('tot')}</th>
              <th>{t('status')}</th>
              <th>{t('date')}</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`order-skeleton-${i}`}>
                  <td colSpan={6}>
                    <div className="skeleton" style={{ height: 30 }} />
                  </td>
                </tr>
              ))}

            {!loading &&
              orders.map((order) => {
                const expanded = expandedId === order.id;
                return (
                  <Fragment key={order.id}>
                    <tr className={expanded ? 'is-expanded' : undefined}>
                      <td>
                        <button
                          className="order-toggle"
                          onClick={() => setExpandedId(expanded ? null : order.id)}
                          aria-expanded={expanded}
                          aria-label={`${order.orderNo} ${t('orderSummary')}`}
                        >
                          <ChevronDown
                            size={14}
                            aria-hidden="true"
                            style={{
                              transform: expanded ? 'rotate(180deg)' : undefined,
                              transition: 'transform var(--dur) var(--ease-out)',
                            }}
                          />
                          <b>{order.orderNo}</b>
                        </button>
                      </td>
                      <td>
                        <div className="customer-cell">
                          <span>
                            <b>{order.name}</b>
                            <small className="muted" style={{ display: 'block' }}>
                              {order.city}
                            </small>
                          </span>
                          <button
                            className="row-btn"
                            onClick={() => setCustomerId(order.id)}
                            aria-label={`${t('viewCustomer')}: ${order.name}`}
                            title={t('viewCustomer')}
                          >
                            <User size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td>
                      <td>
                        <b className="money">{formatMoney(order.totalMillimes)}</b>
                      </td>
                      <td>
                        <span className={`status-pill status-${order.status}`}>{t(order.status)}</span>
                      </td>
                      <td className="muted">{dateFormat(order.createdAt)}</td>
                    </tr>
                    {expanded && (
                      <tr key={`${order.id}-detail`} className="order-detail-row">
                        <td colSpan={6}>
                          <div className="order-detail">
                            {order.items.map((item) => (
                              <div className="order-detail-line" key={item.bookId}>
                                <span
                                  className="book-swatch"
                                  style={{ ['--c' as string]: item.color }}
                                  aria-hidden="true"
                                />
                                <span>{item.title}</span>
                                <span className="muted">×{item.qty}</span>
                                <b className="money">{formatMoney(item.lineTotalMillimes)}</b>
                              </div>
                            ))}
                            <div className="order-detail-line order-detail-total">
                              <span>
                                <ShoppingBag size={14} aria-hidden="true" /> {t('tot')}
                              </span>
                              <b className="money">{formatMoney(order.totalMillimes)}</b>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}

            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={6}>
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <ReceiptText size={22} aria-hidden="true" />
                    </div>
                    <b>{t('noOrders')}</b>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {customerOrder && (
        <div
          className="ov on"
          role="dialog"
          aria-modal="true"
          aria-label={t('customerDetails')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCustomerId(null);
          }}
        >
          <div className="fm modal customer-card">
            <div className="checkout-head">
              <h2>
                <User size={20} aria-hidden="true" />
                {t('customerDetails')}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setCustomerId(null)}
                aria-label={t('cl')}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="customer-order-meta">
              <b>{customerOrder.orderNo}</b>
              <span className={`status-pill status-${customerOrder.status}`}>
                {t(customerOrder.status)}
              </span>
            </div>

            <dl className="customer-details">
              <div>
                <dt>
                  <User size={13} aria-hidden="true" />
                  {t('nm')}
                </dt>
                <dd>{customerOrder.name}</dd>
              </div>
              <div>
                <dt>
                  <Phone size={13} aria-hidden="true" />
                  {t('ph')}
                </dt>
                <dd>
                  <a href={`tel:${customerOrder.phone}`}>{customerOrder.phone}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <MapPin size={13} aria-hidden="true" />
                  {t('ct')}
                </dt>
                <dd>{customerOrder.city}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={13} aria-hidden="true" />
                  {t('ad')}
                </dt>
                <dd>{customerOrder.address}</dd>
              </div>
              <div>
                <dt>
                  <ReceiptText size={13} aria-hidden="true" />
                  {t('date')}
                </dt>
                <dd>{dateFormat(customerOrder.createdAt)}</dd>
              </div>
            </dl>

            <div className="order-summary">
              <span className="summary-title">{t('orderSummary')}</span>
              {customerOrder.items.map((item) => (
                <div className="summary-row" key={item.bookId}>
                  <span>
                    {item.title} ×{item.qty}
                  </span>
                  <b>{formatMoney(item.lineTotalMillimes)}</b>
                </div>
              ))}
              <div className="summary-row summary-total">
                <span>{t('tot')}</span>
                <b>{formatMoney(customerOrder.totalMillimes)}</b>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
