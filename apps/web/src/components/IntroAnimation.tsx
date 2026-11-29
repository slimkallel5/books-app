import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/animations';
import { useI18n } from '../lib/i18n';
import type { IntroScene } from '../lib/introScene';

const SKIP_LABELS = {
  en: 'Skip ›',
  fr: 'Passer ›',
  ar: 'تخطّي ›',
} as const;

const shouldSkipIntro = () =>
  import.meta.env.MODE === 'test' || prefersReducedMotion();

/**
 * Full-screen 3D intro shown once when the home page loads. The animation
 * itself lives in `introScene`; this component owns the overlay lifecycle,
 * body scroll lock and the skip button.
 */
export function IntroAnimation() {
  const { locale } = useI18n();
  const localeRef = useRef(locale);
  localeRef.current = locale;

  const [hidden, setHidden] = useState(shouldSkipIntro);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (hidden) return;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    document.body.style.overflow = 'hidden';
    let intro: IntroScene | null = null;
    let hideTimer: number | undefined;
    let finished = false;
    let cancelled = false;

    const end = () => {
      if (finished) return;
      finished = true;
      intro?.end();
      root.style.opacity = '0';
      document.body.style.overflow = '';
      hideTimer = window.setTimeout(() => setHidden(true), 900);
    };
    endRef.current = end;

    // Keep three.js/gsap out of the initial bundle; the overlay is painted
    // immediately and the 3D scene starts as soon as the chunk arrives.
    void import('../lib/introScene')
      .then(({ runIntro }) => {
        if (cancelled || finished) return;
        intro = runIntro(canvas, { locale: localeRef.current, onEnd: end });
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) end();
      });

    return () => {
      cancelled = true;
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      document.body.style.overflow = '';
      intro?.dispose();
      endRef.current = () => undefined;
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <div id="intro" ref={rootRef}>
      <canvas id="cv3" ref={canvasRef} aria-hidden="true" />
      <button type="button" className="ghost" id="sk" onClick={() => endRef.current()}>
        {SKIP_LABELS[locale]}
      </button>
    </div>
  );
}
