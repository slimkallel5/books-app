import {
  ArrowRight,
  BookPlus,
  CheckCircle2,
  PackageSearch,
  ReceiptText,
  TriangleAlert,
} from 'lucide-react';
import { formatMoney, type Book, type Order } from '@maktaba/shared';
import { useI18n } from '../../lib/i18n';
import { stockTone } from '../../lib/stock';

interface Props {
  books: Book[];
  orders: Order[];
  loading: boolean;
  onViewOrders: () => void;
  onViewCatalogue: () => void;
  onNewBook: () => void;
}

export function AdminOverview({
  books,
  orders,
  loading,
  onViewOrders,
  onViewCatalogue,
  onNewBook,
}: Props) {
  const { t, level } = useI18n();
  const recent = [...orders]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5);
  const lowStock = books
    .filter((book) => book.stock < 10)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);

  return (
    <div className="two-col">
      <div className="panel">
        <div className="panel-head">
          <h2>
            <ReceiptText size={18} aria-hidden="true" />
            {t('recentOrders')}
          </h2>
          <button className="ghost" onClick={onViewOrders}>
            {t('orders')}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
        <div className="panel-body">
          {loading ? (
            <div className="overview-list">
              {Array.from({ length: 4 }).map((_, i) => (
                <div className="skeleton" key={i} style={{ height: 52 }} />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <ReceiptText size={22} aria-hidden="true" />
              </div>
              <b>{t('noOrders')}</b>
            </div>
          ) : (
            <ul className="overview-list">
              {recent.map((order) => (
                <li key={order.id} className="overview-row">
                  <span className="avatar" aria-hidden="true">
                    {order.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="overview-main">
                    <b>{order.name}</b>
                    <small>
                      {order.orderNo} · {order.items.length} {order.items.length === 1 ? t('item') : t('items')}
                    </small>
                  </span>
                  <span className="overview-end">
                    <b className="money">{formatMoney(order.totalMillimes)}</b>
                    <span className={`status-pill status-${order.status}`}>{t(order.status)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="panel">
          <div className="panel-head">
            <h2>
              <TriangleAlert size={18} aria-hidden="true" />
              {t('lowStock')}
            </h2>
            <button className="ghost" onClick={onViewCatalogue}>
              {t('catalogue')}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="panel-body">
            {loading ? (
              <div className="skeleton" style={{ height: 90 }} />
            ) : lowStock.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <CheckCircle2 size={22} aria-hidden="true" />
                </div>
                <b>{t('allStocked')}</b>
              </div>
            ) : (
              <ul className="overview-list">
                {lowStock.map((book) => (
                  <li key={book.id} className="overview-row">
                    <span
                      className="book-swatch"
                      style={{ ['--c' as string]: book.color }}
                      aria-hidden="true"
                    />
                    <span className="overview-main">
                      <b>{book.title}</b>
                      <small>{level(book.level)}</small>
                    </span>
                    <span className={`stock-chip ${stockTone(book.stock)}`}>
                      {book.stock} · {t('stock')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>
              <PackageSearch size={18} aria-hidden="true" />
              {t('actions')}
            </h2>
          </div>
          <div className="panel-body" style={{ display: 'grid', gap: 10 }}>
            <button className="btn" onClick={onNewBook}>
              <BookPlus size={16} aria-hidden="true" />
              {t('newBook')}
            </button>
            <button className="ghost" onClick={onViewOrders}>
              <ReceiptText size={15} aria-hidden="true" />
              {t('orders')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
