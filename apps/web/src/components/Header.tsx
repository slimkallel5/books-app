import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  BookOpen,
  Globe,
  House,
  LibraryBig,
  Menu,
  Monitor,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { LOCALES, type Locale } from '@maktaba/shared';
import { useI18n } from '../lib/i18n';
import { useCart, useUi, cartCount } from '../lib/store';
import { prefersReducedMotion } from '../lib/animations';
import { EASE_OUT } from '../lib/motion';

const THEME_ORDER = ['light', 'dark', 'system'] as const;
const THEME_ICONS = { light: Sun, dark: Moon, system: Monitor } as const;

const NAV = [
  { hash: '#hero', labelKey: 'home', Icon: House },
  { hash: '#catalogue', labelKey: 'catalogue', Icon: LibraryBig },
  { hash: '#feat', labelKey: 'bs', Icon: Sparkles },
] as const;

/** Sticky header: navigation, theme, language switch and the live cart button. */
export function Header({ cartButtonRef }: { cartButtonRef?: React.RefObject<HTMLButtonElement> }) {
  const { t, locale } = useI18n();
  const setLocale = useUi((s) => s.setLocale);
  const theme = useUi((s) => s.theme);
  const setTheme = useUi((s) => s.setTheme);
  const toggleCart = useUi((s) => s.toggleCart);
  const lines = useCart((s) => s.lines);
  const count = cartCount(lines);
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 8));

  const ThemeIcon = THEME_ICONS[theme];
  const cycleTheme = () => {
    const next = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]!;
    setTheme(next);
  };

  const goToSection = (hash: string) => {
    setMenuOpen(false);
    const scroll = () =>
      document
        .querySelector(hash)
        ?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(scroll, 120);
      return;
    }
    scroll();
  };

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="Maktaba">
          <span className="logo-mark" aria-hidden="true">
            <BookOpen size={19} strokeWidth={2.2} />
          </span>
          <span>
            Mak<b>t</b>aba
          </span>
        </Link>

        <nav className="main-nav" aria-label={t('menu')}>
          {NAV.map(({ hash, labelKey, Icon }) => (
            <button key={hash} className="nav-link" onClick={() => goToSection(hash)}>
              <Icon size={16} aria-hidden="true" />
              <span>{t(labelKey)}</span>
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <Link to="/admin" className="icon-btn admin-link" aria-label={t('admin')} title={t('admin')}>
            <ShieldCheck size={18} aria-hidden="true" />
          </Link>

          <motion.button
            className="icon-btn"
            onClick={cycleTheme}
            aria-label={`${t('theme')}: ${theme}`}
            title={`${t('theme')}: ${theme}`}
            whileTap={{ scale: 0.9, rotate: -12 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                className="theme-icon"
                initial={{ opacity: 0, rotate: -50, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 50, scale: 0.8 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <ThemeIcon size={18} aria-hidden="true" />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <label className="lang-wrap" title={t('language')}>
            <Globe size={16} aria-hidden="true" />
            <span className="sr-only">{t('language')}</span>
            <select
              id="lang"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
          </label>

          <motion.button
            className="cart-btn"
            id="cb"
            ref={cartButtonRef}
            onClick={() => toggleCart(true)}
            aria-label={`${t('cart')} (${count})`}
            whileTap={{ scale: 0.96 }}
          >
            <ShoppingBag size={17} aria-hidden="true" />
            <span className="cart-label">{t('cart')}</span>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={count}
                className="cart-count"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <button
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={t('menu')}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="mobile-nav"
            aria-label={t('menu')}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { duration: 0.3, ease: EASE_OUT } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
          >
            {NAV.map(({ hash, labelKey, Icon }) => (
              <button key={hash} className="mobile-nav-link" onClick={() => goToSection(hash)}>
                <Icon size={18} aria-hidden="true" />
                {t(labelKey)}
              </button>
            ))}
            <Link className="mobile-nav-link" to="/admin" onClick={() => setMenuOpen(false)}>
              <ShieldCheck size={18} aria-hidden="true" />
              {t('admin')}
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
