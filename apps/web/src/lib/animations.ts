/** Shared animation helpers, all of which honour `prefers-reduced-motion`. */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Fly a coloured rectangle from `from` to `to`, used for the add-to-cart and
 * spine-to-catalogue animations. Falls back to doing nothing when the user has
 * reduced motion enabled.
 */
export function flyElement(
  from: DOMRect,
  to: DOMRect,
  options: { color: string; width?: number; height?: number; scaleTo?: DOMRect },
): void {
  if (prefersReducedMotion()) return;

  const width = options.width ?? 28;
  const height = options.height ?? 38;
  const el = document.createElement('div');
  el.className = 'fly';
  el.style.cssText = `left:${from.left + from.width / 2 - width / 2}px;top:${from.top}px;width:${width}px;height:${height}px;background:${options.color}`;
  document.body.append(el);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  const keyframes: Keyframe[] = options.scaleTo
    ? [
        { transform: 'none' },
        {
          transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 90}px) rotate(-8deg) scale(1.2)`,
          offset: 0.4,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${options.scaleTo.width / width}, ${
            options.scaleTo.height / height
          })`,
        },
      ]
    : [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(200deg) scale(.4)`,
          opacity: 0.2,
        },
      ];

  el.animate(keyframes, {
    duration: options.scaleTo ? 1100 : 700,
    easing: options.scaleTo ? 'ease-in-out' : 'cubic-bezier(.5,-.3,.7,.5)',
    fill: 'forwards',
  }).onfinish = () => el.remove();
}

/** Re-trigger a CSS animation class on an element (used for the cart "bump"). */
export function replayClass(el: HTMLElement | null, className: string): void {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

interface FlyBookOptions {
  from: DOMRect;
  target: () => DOMRect | null;
  color: string;
  label: string;
  duration?: number;
  onFinish?: () => void;
}

/**
 * Fly a small book spine from the shelf to a moving target (the level filter),
 * following the target while the page scrolls. Returns a cancel function that
 * removes the clone without firing `onFinish`.
 */
export function flyBookToTarget({
  from,
  target,
  color,
  label,
  duration = 950,
  onFinish,
}: FlyBookOptions): () => void {
  const el = document.createElement('div');
  el.className = 'shelf-fly';
  el.textContent = label;
  el.style.setProperty('--c', color);
  el.style.width = `${from.width}px`;
  el.style.height = `${from.height}px`;
  document.body.append(el);

  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  el.style.left = `${startX}px`;
  el.style.top = `${startY}px`;
  el.style.transform = 'translate(-50%, -50%)';
  const start = performance.now();
  let frame = 0;
  let finished = false;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    el.remove();
  };

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = easeInOutCubic(t);
    const rect = target();
    const targetX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const targetY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const x = startX + (targetX - startX) * eased;
    const y = startY + (targetY - startY) * eased - Math.sin(Math.PI * t) * 130;
    const scale = 1 - 0.55 * eased;
    const spin = t * 360;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.transform = `translate(-50%, -50%) perspective(700px) rotateY(${spin}deg) rotateZ(${
      Math.sin(Math.PI * t) * -10
    }deg) scale(${scale})`;

    if (t < 1) {
      frame = requestAnimationFrame(step);
    } else {
      cleanup();
      onFinish?.();
    }
  };

  frame = requestAnimationFrame(step);
  return cleanup;
}
