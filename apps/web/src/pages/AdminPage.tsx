import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  ReceiptText,
  Star,
  Store,
  Wallet,
} from 'lucide-react';
import {
  formatMoney,
  type Book,
  type Level,
  type OrderStatus,
} from '@maktaba/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, type ApiErrorDetails } from '../lib/api';
import { useAuth, useToasts } from '../lib/store';
import { useI18n } from '../lib/i18n';
import { EASE_OUT } from '../lib/motion';
import { StatCard } from '../components/admin/StatCard';
import { AdminCatalogue } from '../components/admin/AdminCatalogue';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminOverview } from '../components/admin/AdminOverview';
import {
  EMPTY_BOOK_FORM,
  type AdminTab,
  type BookFormState,
} from '../components/admin/types';
import { formFromDraft, useAdminDraft } from '../lib/adminDraft';

/** A 401 already dropped the session; the route guard sends the user to /admin/login. */
const isAuthError = (err: unknown) => err instanceof ApiError && err.status === 401;

const TABS: { id: AdminTab; labelKey: 'overview' | 'catalogue' | 'orders'; Icon: typeof LayoutDashboard }[] =
  [
    { id: 'overview', labelKey: 'overview', Icon: LayoutDashboard },
    { id: 'catalogue', labelKey: 'catalogue', Icon: LibraryBig },
    { id: 'orders', labelKey: 'orders', Icon: ReceiptText },
  ];

/** Admin dashboard: catalogue KPIs, book management and incoming orders. */
export function AdminPage() {
  const { t } = useI18n();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const pushToast = useToasts((s) => s.push);
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<AdminTab>(() => useAdminDraft.getState().tab);
  const [form, setForm] = useState<BookFormState>(() =>
    formFromDraft(useAdminDraft.getState()),
  );
  const [editingId, setEditingId] = useState<number | null>(
    () => useAdminDraft.getState().editingId,
  );
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ApiErrorDetails | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [bookQuery, setBookQuery] = useState('');
  const [bookLevel, setBookLevel] = useState<Level | 'all'>('all');
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatus, setOrderStatus] = useState<OrderStatus | 'all'>('all');

  // Mirror every edit into the draft so a token-expiry redirect to the login
  // page can restore the form instead of discarding what the user typed.
  useEffect(() => {
    useAdminDraft.getState().save({ tab, editingId, form });
  }, [tab, editingId, form]);

  const booksQuery = useQuery({
    queryKey: ['books', { limit: 60, sort: 'featured' }],
    queryFn: () => api.listBooks({ limit: 60 }),
  });

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.listOrders(token!),
    enabled: !!token,
  });

  const books = useMemo(() => booksQuery.data?.items ?? [], [booksQuery.data]);
  const orders = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['books'] });
    void queryClient.invalidateQueries({ queryKey: ['featured'] });
  };

  const filteredBooks = useMemo(() => {
    const needle = bookQuery.trim().toLowerCase();
    return books.filter(
      (book) =>
        (bookLevel === 'all' || book.level === bookLevel) &&
        (!needle ||
          book.title.toLowerCase().includes(needle) ||
          book.slug.toLowerCase().includes(needle)),
    );
  }, [books, bookQuery, bookLevel]);

  const filteredOrders = useMemo(() => {
    const needle = orderQuery.trim().toLowerCase();
    return orders.filter(
      (order) =>
        (orderStatus === 'all' || order.status === orderStatus) &&
        (!needle ||
          order.name.toLowerCase().includes(needle) ||
          order.orderNo.toLowerCase().includes(needle) ||
          order.city.toLowerCase().includes(needle)),
    );
  }, [orders, orderQuery, orderStatus]);

  const revenue = orders.reduce((sum, order) => sum + order.totalMillimes, 0);
  const featuredCount = books.filter((book) => book.isFeatured).length;
  const pendingCount = orders.filter((order) => order.status === 'pending').length;
  const lowStockCount = books.filter((book) => book.stock < 10).length;

  const startEdit = (book: Book) => {
    setEditingId(book.id);
    setForm({
      slug: book.slug,
      title: book.title,
      level: book.level,
      color: book.color,
      price: book.priceMillimes / 1000,
      discountPct: book.discountPct,
      spineW: book.spineW,
      spineH: book.spineH,
      description: book.description,
      isFeatured: book.isFeatured,
      isArabic: book.isArabic,
      stock: book.stock,
      coverUrl: book.coverUrl,
      backCoverUrl: book.backCoverUrl,
      pdfUrl: book.pdfUrl,
      coverFile: null,
      backCoverFile: null,
      pdfFile: null,
    });
    setError(null);
    setFieldErrors(null);
    setTab('catalogue');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_BOOK_FORM);
    setError(null);
    setFieldErrors(null);
  };

  const newBook = () => {
    cancelEdit();
    setTab('catalogue');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setFieldErrors(null);
    setBusy(true);
    const payload = {
      slug: form.slug,
      title: form.title,
      level: form.level,
      color: form.color,
      priceMillimes: Math.round(form.price * 1000),
      discountPct: Number(form.discountPct),
      spineW: Number(form.spineW),
      spineH: Number(form.spineH),
      description: form.description,
      isFeatured: form.isFeatured,
      isArabic: form.isArabic,
      stock: Number(form.stock),
      coverUrl: form.coverUrl,
      backCoverUrl: form.backCoverUrl,
      pdfUrl: form.pdfUrl,
    };
    let saved: Book | null = null;
    try {
      saved = editingId
        ? await api.updateBook(token, editingId, payload)
        : await api.createBook(token, payload);
      if (form.coverFile) saved = await api.uploadCover(token, saved.id, form.coverFile);
      if (form.backCoverFile) {
        saved = await api.uploadBackCover(token, saved.id, form.backCoverFile);
      }
      if (form.pdfFile) saved = await api.uploadPdf(token, saved.id, form.pdfFile);
      pushToast(editingId ? t('updated') : t('created'), 'success');
      cancelEdit();
      invalidate();
    } catch (err) {
      // Keep the saved row in edit mode so a retry cannot create a duplicate.
      if (saved) {
        setEditingId(saved.id);
        setForm((current) => ({
          ...current,
          coverUrl: saved!.coverUrl,
          backCoverUrl: saved!.backCoverUrl,
          pdfUrl: saved!.pdfUrl,
        }));
      }
      if (isAuthError(err)) return;
      if (err instanceof ApiError) {
        setFieldErrors(err.details ?? null);
        setError(err.describe());
      } else {
        setError(t('error'));
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    if (!token) return;
    try {
      await api.deleteBook(token, id);
      pushToast(t('deleted'), 'success');
      if (editingId === id) cancelEdit();
      invalidate();
    } catch (err) {
      if (isAuthError(err)) return;
      pushToast(err instanceof ApiError ? err.message : t('error'), 'error');
    } finally {
      setConfirmingId(null);
    }
  };

  const signOut = () => {
    useAdminDraft.getState().clear();
    logout();
  };

  const initials =
    user?.name
      .split(/\s+/)
      .map((part) => part.slice(0, 1))
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? 'MK';

  return (
    <div className="admin">
      <aside className="admin-side">
        <span className="admin-side-label">{t('dashboard')}</span>
        {TABS.map(({ id, labelKey, Icon }) => (
          <button
            key={id}
            className={`admin-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => setTab(id)}
            aria-current={tab === id ? 'page' : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            {t(labelKey)}
          </button>
        ))}

        <div className="admin-side-sep" />

        <Link className="admin-side-link" to="/" title={t('backToStore')}>
          <Store size={16} aria-hidden="true" />
          <span>{t('backToStore')}</span>
        </Link>
        <button className="admin-side-link" onClick={signOut} title={t('logout')}>
          <LogOut size={16} aria-hidden="true" />
          <span>{t('logout')}</span>
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>{tab === 'overview' ? t('dashboard') : t(tab)}</h1>
            <p>
              {t('dashboard')} · {t(tab)}
            </p>
          </div>
          <div className="admin-user">
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <span>
              <b>{user?.name ?? t('admin')}</b>
              <small>{user?.email}</small>
            </span>
            <button className="icon-btn" onClick={signOut} aria-label={t('logout')} title={t('logout')}>
              <LogOut size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {tab === 'overview' && (
          <div className="stats-grid">
            <StatCard
              label={t('statBooks')}
              value={booksQuery.data?.total ?? books.length}
              icon={LibraryBig}
              tint="var(--acc-soft)"
              color="var(--acc)"
              hint={`${featuredCount} ${t('featured')}`}
              delay={0}
            />
            <StatCard
              label={t('statOrders')}
              value={orders.length}
              icon={ReceiptText}
              tint="var(--info-soft)"
              color="var(--info)"
              hint={`${pendingCount} ${t('pending')}`}
              delay={0.06}
            />
            <StatCard
              label={t('statRevenue')}
              value={revenue}
              icon={Wallet}
              tint="var(--ok-soft)"
              color="var(--ok)"
              format={(value) => formatMoney(Math.round(value))}
              hint={`${orders.length} ${orders.length === 1 ? t('order') : t('orders')}`}
              delay={0.12}
            />
            <StatCard
              label={t('statFeatured')}
              value={featuredCount}
              icon={Star}
              tint="var(--gold-soft)"
              color="var(--gold)"
              hint={`${lowStockCount} ${t('lowStock')}`}
              delay={0.18}
            />
          </div>
        )}

        {(booksQuery.isError || ordersQuery.isError) &&
          !isAuthError(booksQuery.error) &&
          !isAuthError(ordersQuery.error) && (
            <div className="panel">
              <div
                className="panel-body"
                style={{ display: 'flex', gap: 12, alignItems: 'center' }}
              >
                <span className="err" role="alert">
                  <AlertTriangle size={15} aria-hidden="true" />
                  {t('error')}
                </span>
                <button
                  className="ghost"
                  onClick={() => {
                    void booksQuery.refetch();
                    void ordersQuery.refetch();
                  }}
                >
                  {t('retry')}
                </button>
                <button className="ghost" onClick={signOut}>
                  {t('logout')}
                </button>
              </div>
            </div>
          )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            {tab === 'overview' && (
              <AdminOverview
                books={books}
                orders={orders}
                loading={booksQuery.isLoading || ordersQuery.isLoading}
                onViewOrders={() => setTab('orders')}
                onViewCatalogue={() => setTab('catalogue')}
                onNewBook={newBook}
              />
            )}

            {tab === 'catalogue' && (
              <AdminCatalogue
                books={filteredBooks}
                total={booksQuery.data?.total ?? books.length}
                loading={booksQuery.isLoading}
                query={bookQuery}
                onQuery={setBookQuery}
                levelFilter={bookLevel}
                onLevelFilter={setBookLevel}
                form={form}
                onFormChange={setForm}
                editingId={editingId}
                busy={busy}
                error={error}
                fieldErrors={fieldErrors}
                confirmingId={confirmingId}
                onConfirmingId={setConfirmingId}
                onSubmit={submit}
                onEdit={startEdit}
                onDelete={remove}
                onCancel={cancelEdit}
              />
            )}

            {tab === 'orders' && (
              <AdminOrders
                orders={filteredOrders}
                loading={ordersQuery.isLoading}
                query={orderQuery}
                onQuery={setOrderQuery}
                status={orderStatus}
                onStatus={setOrderStatus}
              />
            )}
          </motion.div>
        </AnimatePresence>

      </main>
    </div>
  );
}
