-- Uploaded assets for a book: a cover image and a printable PDF edition.
-- Both store API-relative paths (e.g. /uploads/covers/12-<uuid>.webp).

ALTER TABLE books ADD COLUMN IF NOT EXISTS pdf_url TEXT;
