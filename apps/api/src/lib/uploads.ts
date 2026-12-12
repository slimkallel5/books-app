import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { open, rm } from 'node:fs/promises';
import path from 'node:path';
import type { Request } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { badRequest } from './errors.js';

export const COVER_DIR = path.join(env.uploadDir, 'covers');
export const PDF_DIR = path.join(env.uploadDir, 'pdfs');
export const UPLOAD_URL_PREFIX = '/uploads';

export const MAX_COVER_BYTES = 8 * 1024 * 1024;
export const MAX_PDF_BYTES = 50 * 1024 * 1024;

const COVER_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

export function ensureUploadDirs(): void {
  mkdirSync(COVER_DIR, { recursive: true });
  mkdirSync(PDF_DIR, { recursive: true });
}

ensureUploadDirs();

function idFromRequest(req: Request): string {
  const id = req.params.id;
  if (!id || !/^\d+$/.test(id)) throw badRequest('Invalid book id');
  return id;
}

const coverStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, COVER_DIR),
  filename: (req, file, cb) =>
    cb(null, `${idFromRequest(req)}-${randomUUID()}${COVER_EXTENSIONS[file.mimetype] ?? '.bin'}`),
});

const backCoverStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, COVER_DIR),
  filename: (req, file, cb) =>
    cb(
      null,
      `back-${idFromRequest(req)}-${randomUUID()}${COVER_EXTENSIONS[file.mimetype] ?? '.bin'}`,
    ),
});

const pdfStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, PDF_DIR),
  filename: (req, _file, cb) => cb(null, `${idFromRequest(req)}-${randomUUID()}.pdf`),
});

export const coverUpload = multer({
  storage: coverStorage,
  limits: { fileSize: MAX_COVER_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (COVER_EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(badRequest('Cover must be a JPEG, PNG, WebP, GIF or AVIF image'));
  },
});

export const backCoverUpload = multer({
  storage: backCoverStorage,
  limits: { fileSize: MAX_COVER_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (COVER_EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(badRequest('Back cover must be a JPEG, PNG, WebP, GIF or AVIF image'));
  },
});

export const pdfUpload = multer({
  storage: pdfStorage,
  limits: { fileSize: MAX_PDF_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(badRequest('Book file must be a PDF'));
  },
});

export const coverUrlFor = (filename: string) => `${UPLOAD_URL_PREFIX}/covers/${filename}`;
export const backCoverUrlFor = (filename: string) => `${UPLOAD_URL_PREFIX}/covers/${filename}`;
export const pdfUrlFor = (filename: string) => `${UPLOAD_URL_PREFIX}/pdfs/${filename}`;

/** Read the leading bytes so a renamed file cannot smuggle in another type. */
export async function hasValidSignature(filePath: string, kind: 'cover' | 'pdf'): Promise<boolean> {
  const header = Buffer.alloc(16);
  const handle = await open(filePath, 'r');
  try {
    await handle.read(header, 0, header.length, 0);
  } finally {
    await handle.close();
  }

  if (kind === 'pdf') return header.subarray(0, 5).toString('ascii') === '%PDF-';

  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  const isGif = header.subarray(0, 4).toString('ascii') === 'GIF8';
  const isWebp =
    header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP';
  const isAvif = header.subarray(4, 8).toString('ascii') === 'ftyp';
  return isJpeg || isPng || isGif || isWebp || isAvif;
}

export async function removeUpload(url: string | null | undefined): Promise<void> {
  if (!url?.startsWith(`${UPLOAD_URL_PREFIX}/`)) return;
  const target = path.resolve(env.uploadDir, url.slice(UPLOAD_URL_PREFIX.length + 1));
  if (target !== env.uploadDir && !target.startsWith(env.uploadDir + path.sep)) return;
  try {
    await rm(target, { force: true });
  } catch {
    // A missing or locked old file must not fail the upload that replaced it.
  }
}

/** Remove a just-written temp file when validation or the DB write fails. */
export async function discardFile(file: Express.Multer.File | undefined): Promise<void> {
  if (!file?.path) return;
  try {
    await rm(file.path, { force: true });
  } catch {
    // Best-effort cleanup only.
  }
}
