-- Arabic-language books render their card and reader right-to-left.

ALTER TABLE books ADD COLUMN IF NOT EXISTS is_arabic BOOLEAN NOT NULL DEFAULT false;
