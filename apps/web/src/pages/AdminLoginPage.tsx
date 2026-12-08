import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../lib/store';
import { useI18n } from '../lib/i18n';
import { EASE_OUT } from '../lib/motion';

export function AdminLoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const setAuth = useAuth((s) => s.setAuth);
  const sessionExpired = useAuth((s) => s.sessionExpired);
  const [email, setEmail] = useState('admin@maktaba.local');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(email, password);
      setAuth(res.token, res.user);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
      >
        <div className="login-art">
          <span className="logo-mark" aria-hidden="true">
            <BookOpen size={22} strokeWidth={2.2} />
          </span>
          <div>
            <h1>Maktaba</h1>
            <p>{t('signInSubtitle')}</p>
          </div>
          <span className="art-note">
            <ShieldCheck size={15} aria-hidden="true" />
            {t('dashboard')}
          </span>
        </div>

        <form className="login-form" onSubmit={submit}>
          <h2>{t('login')}</h2>
          <p>{t('signInSubtitle')}</p>

          <div className="field">
            <label htmlFor="email">
              <Mail size={13} aria-hidden="true" />
              {t('email')}
            </label>
            <div className="input-wrap">
              <Mail size={16} aria-hidden="true" />
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">
              <Lock size={13} aria-hidden="true" />
              {t('password')}
            </label>
            <div className="input-wrap">
              <Lock size={16} aria-hidden="true" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="peek"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t('hidePassword') : t('showPassword')}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {sessionExpired && !error && (
            <motion.span
              className="err"
              role="status"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <AlertTriangle size={15} aria-hidden="true" />
              {t('sessionExpired')}
            </motion.span>
          )}

          {error && (
            <motion.span
              className="err"
              role="alert"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <AlertTriangle size={15} aria-hidden="true" />
              {error}
            </motion.span>
          )}

          {import.meta.env.DEV && (
            <span className="login-hint">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>
                Demo admin: <code>admin@maktaba.local</code> · <code>admin12345</code>
              </span>
            </span>
          )}

          <button className="btn" type="submit" disabled={busy}>
            {busy && <Loader2 size={16} className="spin" aria-hidden="true" />}
            {busy ? t('loading') : t('login')}
          </button>

          <Link className="ghost" to="/" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={15} aria-hidden="true" />
            {t('backToStore')}
          </Link>
        </form>
      </motion.div>
    </div>
  );
}
