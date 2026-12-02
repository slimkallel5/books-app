import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, BookOpen, Heart, Mail, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { prefersReducedMotion } from '../lib/animations';

export function Footer() {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  const go = (hash: string) => {
    const scroll = () =>
      document.querySelector(hash)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(scroll, 120);
      return;
    }
    scroll();
  };

  const toTop = () =>
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

  return (
    <footer>
      <div className="footer-brand">
        <div className="logo" style={{ color: 'inherit' }}>
          <span className="logo-mark" aria-hidden="true">
            <BookOpen size={19} strokeWidth={2.2} />
          </span>
          <span>
            Mak<b style={{ color: 'var(--gold)' }}>t</b>aba
          </span>
        </div>
        <p>{t('ft')}</p>
        <span className="hero-badge" style={{ color: 'color-mix(in srgb, var(--bg) 75%, transparent)' }}>
          <Sparkles size={15} aria-hidden="true" style={{ color: 'var(--gold)' }} />
          {t('bs')}
        </span>
      </div>

      <div className="footer-col">
        <h4>{t('catalogue')}</h4>
        <ul>
          <li>
            <button onClick={() => go('#catalogue')}>{t('ch')}</button>
          </li>
          <li>
            <button onClick={() => go('#feat')}>{t('bs')}</button>
          </li>
          <li>
            <button onClick={() => go('#hero')}>{t('home')}</button>
          </li>
        </ul>
      </div>

      <div className="footer-col">
        <h4>{t('admin')}</h4>
        <ul>
          <li>
            <Link to="/admin">
              <ShieldCheck size={14} aria-hidden="true" />
              {t('dashboard')}
            </Link>
          </li>
          <li>
            <Link to="/admin/login">{t('login')}</Link>
          </li>
        </ul>
      </div>

      <div className="footer-col">
        <h4>{t('customer')}</h4>
        <ul>
          <li>
            <a href="mailto:hello@maktaba.tn">
              <Mail size={14} aria-hidden="true" />
              hello@maktaba.tn
            </a>
          </li>
          <li>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <MapPin size={14} aria-hidden="true" />
              Tunis, Tunisia
            </span>
          </li>
        </ul>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Maktaba · Digital library</span>
        <span>
          Made with <Heart size={13} className="heart" aria-hidden="true" /> for readers
        </span>
        <button onClick={toTop} style={{ color: 'inherit' }}>
          <ArrowUp size={14} aria-hidden="true" />
          {t('scrollTop')}
        </button>
      </div>
    </footer>
  );
}
