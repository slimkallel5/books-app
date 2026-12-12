import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  GraduationCap,
  LibraryBig,
  Search,
  SearchX,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { LEVELS, SORTS, type Book, type Level, type Sort } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useBooks, useFeatured } from '../lib/hooks';
import { BookCard } from '../components/BookCard';
import { QuickView } from '../components/QuickView';
import { ShelfRoom } from '../components/ShelfRoom';
import { BookReader } from '../components/BookReader';
import { api } from '../lib/api';
import { useQuery } from '@tanstack/react-query';
import { prefersReducedMotion } from '../lib/animations';
import { EASE_OUT, fadeUp, stagger } from '../lib/motion';

const LEVELS_ALL = LEVELS;

export function HomePage({ cartButtonRef }: { cartButtonRef: React.RefObject<HTMLButtonElement> }) {
  const { t, level } = useI18n();

  const [q, setQ] = useState('');
  const [levelFilter, setLevelFilter] = useState<Level | 'all'>('all');
  const [sort, setSort] = useState<Sort>('featured');
  const [readerId, setReaderId] = useState<number | null>(null);
  const [quickViewBook, setQuickViewBook] = useState<Book | null>(null);
  const [pendingShelfSelection, setPendingShelfSelection] = useState(false);
  const [animateCatalogue, setAnimateCatalogue] = useState(false);
  const [showTop, setShowTop] = useState(false);

  const catalogueRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const levelSelectRef = useRef<HTMLSelectElement>(null);
  const catalogueAnimationTimer = useRef<number | undefined>(undefined);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (value) => setShowTop(value > 700));

  const { data: featured } = useFeatured();
  const { data: list, isLoading, isPlaceholderData } = useBooks({
    q,
    level: levelFilter,
    sort,
    limit: 60,
  });
  // The shelf always shows the full catalogue, independent of the active filters.
  const { data: allBooks } = useBooks({ limit: 60 });

  const shelfBooks: Book[] = useMemo(() => allBooks?.items ?? [], [allBooks]);

  const { data: readerBook } = useQuery({
    queryKey: ['book', readerId],
    queryFn: () => api.getBook(readerId!),
    enabled: readerId !== null,
  });

  const featuredItems = featured?.items ?? [];

  useEffect(() => {
    if (!pendingShelfSelection || isPlaceholderData || !list) return;
    setPendingShelfSelection(false);
    setAnimateCatalogue(true);
    window.clearTimeout(catalogueAnimationTimer.current);
    catalogueAnimationTimer.current = window.setTimeout(() => setAnimateCatalogue(false), 1200);
  }, [pendingShelfSelection, isPlaceholderData, list]);

  useEffect(() => () => window.clearTimeout(catalogueAnimationTimer.current), []);

  const handleSelectLevel = (lvl: Level) => {
    setQ('');
    setSort('featured');
    setLevelFilter(lvl);
    setPendingShelfSelection(true);
  };

  const resetFilters = () => {
    setQ('');
    setLevelFilter('all');
    setSort('featured');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const hero = heroRef.current;
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    hero.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const scrollTo = (selector: string) =>
    document.querySelector(selector)?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });

  const scrollToCatalogue = () => scrollTo('#catalogue');

  return (
    <>
      <div className="hero" id="hero" ref={heroRef} onPointerMove={handlePointerMove}>
        <motion.div
          className="hero-copy"
          initial="hidden"
          animate="visible"
          variants={stagger(0.1, 0.09)}
        >
          <motion.span className="eyebrow" variants={fadeUp}>
            <span aria-hidden="true">
              <Sparkles size={13} />
            </span>
            {t('bs')}
          </motion.span>

          <motion.h1 id="h1" variants={fadeUp} dangerouslySetInnerHTML={{ __html: t('h1') }} />
          <motion.p id="hp" variants={fadeUp}>
            {t('hp')}
          </motion.p>

          <motion.div className="hero-actions" variants={fadeUp}>
            <button className="btn" id="cta" onClick={scrollToCatalogue}>
              {t('cta')}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="ghost" onClick={() => scrollTo('#feat')}>
              <Sparkles size={15} aria-hidden="true" />
              {t('bs')}
            </button>
          </motion.div>

          <motion.div className="hero-badges" variants={fadeUp}>
            <span className="hero-badge">
              <LibraryBig size={16} aria-hidden="true" />
              <b>{shelfBooks.length}</b> {t('books')}
            </span>
            <span className="hero-badge">
              <GraduationCap size={16} aria-hidden="true" />
              {LEVELS_ALL.length} {t('levels')}
            </span>
            <span className="hero-badge">
              <Truck size={16} aria-hidden="true" />
              {t('freeDelivery')}
            </span>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-shelf"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.18 }}
        >
          <ShelfRoom
            books={shelfBooks}
            catalogueRef={catalogueRef}
            levelSelectRef={levelSelectRef}
            onSelectLevel={handleSelectLevel}
          />
        </motion.div>
      </div>

      <section className="cat" id="catalogue" ref={catalogueRef}>
        <motion.div
          className="section-head"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <div>
            <h2 id="ch">{t('ch')}</h2>
            <p className="section-sub">{t('hp')}</p>
          </div>
          <span className="count-chip">
            <LibraryBig size={14} aria-hidden="true" />
            <b>{list?.total ?? 0}</b> {t('results')}
          </span>
        </motion.div>

        <div className="tools">
          <div className="search-wrap">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="q">
              {t('q')}
            </label>
            <input
              id="q"
              placeholder={t('q')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button className="search-clear" onClick={() => setQ('')} aria-label={t('clear')}>
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <label className="filter-wrap" htmlFor="lv">
            <GraduationCap size={16} aria-hidden="true" />
            <span className="sr-only">{t('bookLevel')}</span>
            <select
              id="lv"
              ref={levelSelectRef}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as Level | 'all')}
            >
              <option value="all">{t('all')}</option>
              {LEVELS_ALL.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {level(lvl)}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-wrap" htmlFor="so">
            <ArrowUpDown size={15} aria-hidden="true" />
            <span className="sr-only">{t('s1')}</span>
            <select id="so" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {s === 'featured' ? t('s1') : s === 'price_asc' ? t('s2') : t('s3')}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid" id="grid">
          {isLoading && !list
            ? Array.from({ length: 8 }).map((_, i) => (
                <div className="card" key={i} aria-hidden="true">
                  <div className="skeleton" style={{ height: 150 }} />
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                  <div className="skeleton" style={{ height: 16, width: '70%' }} />
                  <div className="skeleton" style={{ height: 34, marginTop: 6 }} />
                </div>
              ))
            : list && list.items.length > 0
              ? list.items.map((book, i) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    cartButtonRef={cartButtonRef}
                    onOpen={(b) => setReaderId(b.id)}
                    onQuickView={setQuickViewBook}
                    enterDelay={animateCatalogue ? Math.min(i * 45, 500) : undefined}
                  />
                ))
              : (
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <SearchX size={24} aria-hidden="true" />
                    </div>
                    <b>{t('none')}</b>
                    <p>{t('q')}</p>
                    <button className="ghost" onClick={resetFilters}>
                      <X size={14} aria-hidden="true" />
                      {t('clear')}
                    </button>
                  </div>
                )}
        </div>
      </section>

      <section className="cat" id="feat">
        <motion.div
          className="section-head"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <div>
            <h2 id="fh">{t('bs')}</h2>
            <p className="section-sub">{t('off')}</p>
          </div>
          <span className="count-chip">
            <Sparkles size={14} aria-hidden="true" />
            <b>{featuredItems.length}</b> {t('books')}
          </span>
        </motion.div>

        <motion.div
          className="grid"
          id="fg"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={fadeUp}
        >
          {featuredItems.map((book, k) => (
            <BookCard
              key={book.id}
              book={book}
              cartButtonRef={cartButtonRef}
              showOldPrice
              onOpen={(b) => setReaderId(b.id)}
              onQuickView={setQuickViewBook}
              tag={
                book.discountPct > 0
                  ? { label: `${t('off')} −${book.discountPct}%` }
                  : { label: `#${k + 1}`, gold: true }
              }
            />
          ))}
        </motion.div>
      </section>

      <AnimatePresence>
        {quickViewBook && (
          <QuickView
            key={quickViewBook.id}
            book={quickViewBook}
            onClose={() => setQuickViewBook(null)}
            onRead={(b) => {
              setQuickViewBook(null);
              setReaderId(b.id);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {readerBook && <BookReader key={readerBook.id} book={readerBook} onClose={() => setReaderId(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {showTop && (
          <motion.button
            className="scroll-top"
            onClick={() => scrollTo('#hero')}
            aria-label={t('scrollTop')}
            title={t('scrollTop')}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            whileHover={{ y: -2 }}
          >
            <ArrowUp size={18} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
