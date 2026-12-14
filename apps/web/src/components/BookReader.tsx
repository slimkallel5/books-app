import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Maximize2,
  Minimize2,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { formatMoney, type BookDetail, type BookPage } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/store';
import { EASE_OUT } from '../lib/motion';
import { assetUrl } from '../lib/api';
import { loadPdf, renderPdfPage } from '../lib/pdf';

interface Props {
  book: BookDetail;
  onClose: () => void;
}

interface Leaf {
  front: PageFace;
  back: PageFace;
}

interface PageFace {
  title: string;
  body: string;
  pageNumber?: number;
  cover?: boolean;
  backCover?: boolean;
}

const blankFace = (): PageFace => ({ title: '—', body: '' });

/**
 * Build the physical leaves of the book: leaf 0 carries the front cover and
 * page 1; each following leaf holds a right-hand page (even) and a left-hand
 * page (odd); the final leaf closes on the back cover.
 */
function buildLeaves(book: BookDetail, pages: PageFace[]): Leaf[] {
  const leaves: Leaf[] = [
    {
      front: { title: book.title, body: '', cover: true },
      back: pages[0] ?? blankFace(),
    },
  ];

  for (let k = 1; 2 * k - 1 < pages.length; k += 1) {
    const isLast = 2 * k + 1 >= pages.length;
    leaves.push({
      front: pages[2 * k - 1]!,
      back: isLast ? { title: book.title, body: '', backCover: true } : pages[2 * k]!,
    });
  }
  return leaves;
}

function pageFace(page: BookPage | undefined, pageNumber: number): PageFace {
  return {
    title: page?.title ?? '—',
    body: page?.body ?? '',
    pageNumber,
  };
}

/** The 3D page-turn reader from the template, driven by real page content or a PDF. */
export function BookReader({ book, onClose }: Props) {
  const { t, level } = useI18n();
  const add = useCart((s) => s.add);
  const [n, setN] = useState(0);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    book.pdfUrl ? 'loading' : 'idle',
  );
  const [pdfPages, setPdfPages] = useState<Record<number, string>>({});
  const [failedPages, setFailedPages] = useState<Record<number, true>>({});
  const [fullscreen, setFullscreen] = useState(false);
  const dragStart = useRef<number | null>(null);
  const didDrag = useRef(false);
  const bookRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const pageUrls = useRef<Record<number, string>>({});
  const pendingPages = useRef<Set<number>>(new Set());

  const hasPdf = Boolean(book.pdfUrl);
  const pdfActive = hasPdf && pdfStatus !== 'error';
  const rtl = book.isArabic;
  const pageCount = pdfActive ? (pdfDoc?.numPages ?? 0) : book.pages.length;
  const total = pageCount > 0 ? 1 + Math.ceil((pageCount - 1) / 2) : 1;

  const coverArt = assetUrl(book.coverUrl);
  const backCoverArt = assetUrl(book.backCoverUrl);
  const pdfHref = assetUrl(book.pdfUrl);

  const pages = useMemo<PageFace[]>(() => {
    if (pdfActive) {
      return Array.from({ length: pageCount }, (_, index) => ({
        title: '',
        body: '',
        pageNumber: index + 1,
      }));
    }
    return book.pages.map((page, index) => pageFace(page, index + 1));
  }, [pdfActive, pageCount, book.pages]);

  const leaves = useMemo(() => buildLeaves(book, pages), [book, pages]);

  useEffect(() => {
    if (!book.pdfUrl) return;
    let cancelled = false;
    setPdfStatus('loading');
    setPdfDoc(null);
    setPdfPages({});
    setFailedPages({});
    Object.values(pageUrls.current).forEach((url) => URL.revokeObjectURL(url));
    pageUrls.current = {};
    pendingPages.current.clear();

    loadPdf(assetUrl(book.pdfUrl)!)
      .then((doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        setPdfDoc(doc);
        setPdfStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setPdfStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [book.pdfUrl]);

  useEffect(() => {
    return () => {
      void pdfDoc?.destroy();
      Object.values(pageUrls.current).forEach((url) => URL.revokeObjectURL(url));
      pageUrls.current = {};
    };
  }, [pdfDoc]);

  // Render only the leaves near the current spread; keep earlier bitmaps so
  // flipping backwards is instant.
  useEffect(() => {
    if (!pdfDoc || pageCount === 0) return;
    let cancelled = false;

    const needed = new Set<number>();
    for (let k = Math.max(0, n - 1); k <= Math.min(total - 1, n + 2); k += 1) {
      if (k === 0) {
        if (pageCount >= 1) needed.add(1);
      } else {
        const even = 2 * k;
        const odd = 2 * k + 1;
        if (even <= pageCount) needed.add(even);
        if (odd <= pageCount) needed.add(odd);
      }
    }

    const queue = [...needed].filter(
      (page) => !pageUrls.current[page] && !pendingPages.current.has(page),
    );
    if (queue.length === 0) return;

    void (async () => {
      for (const page of queue) {
        if (cancelled) return;
        pendingPages.current.add(page);
        try {
          const url = await renderPdfPage(pdfDoc, page);
          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }
          pageUrls.current[page] = url;
          setPdfPages((current) => ({ ...current, [page]: url }));
        } catch {
          if (!cancelled) setFailedPages((current) => ({ ...current, [page]: true }));
        } finally {
          pendingPages.current.delete(page);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, n, total, pageCount]);

  const go = useCallback(
    (delta: number) => setN((current) => Math.max(0, Math.min(total, current + delta))),
    [total],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await overlayRef.current?.requestFullscreen();
      }
    } catch {
      // Fullscreen can be denied (embedded frames, missing user gesture); the
      // reader still fills the viewport.
    }
  }, []);

  const close = useCallback(() => {
    if (document.fullscreenElement === overlayRef.current) {
      void document.exitFullscreen().catch(() => {});
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === overlayRef.current);
    document.addEventListener('fullscreenchange', onChange);
    onChange();
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
      const prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === nextKey || e.key === 'PageDown') go(1);
      if (e.key === prevKey || e.key === 'PageUp') go(-1);
      if (e.key === 'Home') setN(0);
      if (e.key === 'End') setN(total);
      if (e.key === 'Escape') {
        if (document.fullscreenElement === overlayRef.current) {
          void document.exitFullscreen().catch(() => {});
          return;
        }
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, go, total, rtl]);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStart.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    const delta = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(delta) > 40) {
      const forward = rtl ? delta > 0 : delta < 0;
      go(forward ? 1 : -1);
      didDrag.current = true;
      window.setTimeout(() => (didDrag.current = false), 50);
    }
  };

  const handleBookClick = (e: React.MouseEvent) => {
    if (didDrag.current) return;
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pastMiddle = e.clientX > rect.left + rect.width / 2;
    go((rtl ? !pastMiddle : pastMiddle) ? 1 : -1);
  };

  const renderFace = (face: PageFace, side: 'front' | 'back') => {
    const classes = ['pg'];
    if (side === 'back') classes.push('b');
    if (face.cover) classes.push('cover');
    if (face.backCover) classes.push('cover', 'bc');

    if (face.cover) {
      return (
        <div className={classes.join(' ')} style={{ ['--c' as string]: book.color }} key={side}>
          {coverArt ? (
            <img className="pg-cover-art" src={coverArt} alt="" />
          ) : (
            <>
              <small>{level(book.level)}</small>
              <h3>{face.title}</h3>
              <span className="pg-cover-brand">Maktaba</span>
            </>
          )}
        </div>
      );
    }

    if (face.backCover) {
      return (
        <div className={classes.join(' ')} style={{ ['--c' as string]: book.color }} key={side}>
          {backCoverArt ? (
            <img className="pg-cover-art" src={backCoverArt} alt="" />
          ) : (
            <>
              <h3>{face.title}</h3>
              <span className="pg-cover-brand">Maktaba</span>
            </>
          )}
        </div>
      );
    }

    if (pdfActive) {
      const image = face.pageNumber ? pdfPages[face.pageNumber] : undefined;
      const failed = face.pageNumber ? failedPages[face.pageNumber] : false;
      classes.push('art');
      return (
        <div className={classes.join(' ')} style={{ ['--c' as string]: book.color }} key={side}>
          {image ? (
            <img className="pg-art" src={image} alt={`Page ${face.pageNumber}`} />
          ) : failed ? (
            <span className="pg-failed" aria-label={t('pdfError')}>
              —
            </span>
          ) : (
            <span className="pg-skeleton" aria-hidden="true" />
          )}
          <div className="n">{face.pageNumber}</div>
        </div>
      );
    }

    return (
      <div className={classes.join(' ')} style={{ ['--c' as string]: book.color }} key={side}>
        <h3>{face.title}</h3>
        <span>{face.body}</span>
        <div className="n">{face.pageNumber}</div>
      </div>
    );
  };

  const progress = total > 0 ? Math.round((n / total) * 100) : 0;

  return (
    <motion.div
      ref={overlayRef}
      className={`ov on reader${fullscreen ? ' is-fullscreen' : ''}${rtl ? ' book-rtl' : ''}`}
      id="vw"
      role="dialog"
      aria-modal="true"
      aria-label={book.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: EASE_OUT }}
    >
      {hasPdf && pdfStatus === 'loading' && (
        <div className="reader-loading" role="status">
          <span className="reader-spinner" aria-hidden="true" />
          {t('pdfLoading')}
        </div>
      )}

      {hasPdf && pdfStatus === 'error' && book.pages.length === 0 && (
        <div className="reader-loading reader-error" role="alert">
          {t('pdfError')}
        </div>
      )}

      {(!hasPdf || pdfStatus === 'ready' || (pdfStatus === 'error' && book.pages.length > 0)) && (
        <motion.div
          className={`bw${n > 0 && n < total ? ' is-open' : ''}`}
          initial={{ opacity: 0, y: 26, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          <div
            className={`book a3${rtl ? ' rtl' : ''}${n > 0 && n < total ? ' open' : ''}${n === total ? ' end' : ''}`}
            id="book"
            ref={bookRef}
            dir={rtl ? 'rtl' : 'ltr'}
            onClick={handleBookClick}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            {leaves.map((leaf, k) => (
              <div
                className={`lf${k < n ? ' fl' : ''}`}
                data-k={k}
                key={k}
                style={{ zIndex: k < n ? k : total - k }}
              >
                {renderFace(leaf.front, 'front')}
                {renderFace(leaf.back, 'back')}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="reader-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="bar" id="bar">
        <button className="icon-btn" onClick={() => setN(0)} aria-label={t('firstPage')}>
          <ChevronsLeft size={18} aria-hidden="true" />
        </button>
        <button className="icon-btn" onClick={() => go(-1)} aria-label={t('back')}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <b>
          {book.title} · {formatMoney(book.finalPriceMillimes)}
        </b>
        <span className="fmt-badge" title={t('a3Reader')}>
          A3
        </span>
        <span className="page-count" dir="ltr" aria-live="polite">
          {n} / {total}
        </span>
        <button className="icon-btn" onClick={() => go(1)} aria-label={t('next')}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <button className="icon-btn" onClick={() => setN(total)} aria-label={t('lastPage')}>
          <ChevronsRight size={18} aria-hidden="true" />
        </button>
        <button
          className="icon-btn"
          onClick={toggleFullscreen}
          title={fullscreen ? t('exitFullscreen') : t('fullscreen')}
          aria-label={fullscreen ? t('exitFullscreen') : t('fullscreen')}
        >
          {fullscreen ? (
            <Minimize2 size={16} aria-hidden="true" />
          ) : (
            <Maximize2 size={16} aria-hidden="true" />
          )}
        </button>
        {pdfHref && (
          <a
            className="icon-btn"
            href={pdfHref}
            target="_blank"
            rel="noreferrer"
            title={t('viewPdf')}
            aria-label={t('viewPdf')}
          >
            <Download size={16} aria-hidden="true" />
          </a>
        )}
        <button className="btn" onClick={() => add(book)}>
          <ShoppingBag size={15} aria-hidden="true" />
          {t('add')}
        </button>
        <button className="ghost" onClick={close}>
          <X size={15} aria-hidden="true" />
          {t('cl')}
        </button>
      </div>
    </motion.div>
  );
}
