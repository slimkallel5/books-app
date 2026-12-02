import { BookOpen } from 'lucide-react';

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
  return (
    <span className="book3d" style={{ ['--c' as string]: color }} aria-hidden="true">
      <span className="book3d-back" />
      <span className="book3d-cover">
        {coverUrl ? (
          <img className="book3d-art" src={coverUrl} alt="" loading="lazy" />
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
