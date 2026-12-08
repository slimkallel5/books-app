import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { assetUrl } from '../lib/api';

interface Props {
  title: string;
  color: string;
  levelLabel?: string;
  coverUrl?: string | null;
}

/**
 * A dimensional book cover used on catalogue cards. Falls back to a typographic
 * cover (spine, page block and foil emblem) when no cover image is available.
 */
export function BookCover({ title, color, levelLabel, coverUrl }: Props) {
  const art = assetUrl(coverUrl);
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [art]);

  return (
    <span className="book3d" style={{ ['--c' as string]: color }} aria-hidden="true">
      <span className="book3d-back" />
      <span className="book3d-cover">
        {art && !failed ? (
          <img className="book3d-art" src={art} alt="" loading="lazy" onError={() => setFailed(true)} />
        ) : (
          <>
            {levelLabel && <span className="book3d-level">{levelLabel}</span>}
            <span className="book3d-emblem">
              <BookOpen size={15} strokeWidth={2.3} />
            </span>
            <span className="book3d-title">{title}</span>
            <span className="book3d-brand">Maktaba</span>
          </>
        )}
      </span>
    </span>
  );
}
