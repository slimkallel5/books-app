import { Router, type RequestHandler } from 'express';
import { bookListQuerySchema, bookUpsertSchema } from '@maktaba/shared';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validate, validatedQuery } from '../../middleware/validate.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import {
  backCoverUpload,
  backCoverUrlFor,
  coverUpload,
  coverUrlFor,
  discardFile,
  hasValidSignature,
  pdfUpload,
  pdfUrlFor,
  removeUpload,
} from '../../lib/uploads.js';
import * as repo from './books.repo.js';

export const booksRouter = Router();

const numericId: RequestHandler = (req, _res, next) => {
  if (/^\d+$/.test(req.params.id ?? '')) return next();
  next(badRequest('Invalid book id'));
};

/** `slug` is the only unique column on `books`; name it instead of the generic conflict. */
function describeWriteError(slug: unknown, err: unknown): unknown {
  if (typeof err === 'object' && err && (err as { code?: string }).code === '23505') {
    return conflict(`A book with the slug "${String(slug)}" already exists`, {
      slug: ['This slug is already taken'],
    });
  }
  return err;
}

/** GET /books — search, filter by level, sort and paginate. */
booksRouter.get('/', validate(bookListQuerySchema, 'query'), async (req, res, next) => {
  try {
    const params = validatedQuery<ReturnType<typeof bookListQuerySchema.parse>>(req);
    const { items, total } = await repo.listBooks(params);
    res.json({
      items,
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    });
  } catch (err) {
    next(err);
  }
});

/** GET /books/:idOrSlug — single book with its reader pages. */
booksRouter.get('/:idOrSlug', async (req, res, next) => {
  try {
    const book = await repo.getBookBySlugOrId(req.params.idOrSlug);
    if (!book) throw notFound('Book not found');
    res.json(book);
  } catch (err) {
    next(err);
  }
});

/** Admin: create a book. */
booksRouter.post('/', requireAuth, requireAdmin, validate(bookUpsertSchema), async (req, res, next) => {
  try {
    const book = await repo.createBook(req.body);
    res.status(201).json(book);
  } catch (err) {
    next(describeWriteError(req.body.slug, err));
  }
});

/** Admin: update a book. */
booksRouter.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(bookUpsertSchema),
  async (req, res, next) => {
    try {
      const existing = await repo.getBookById(Number(req.params.id));
      if (!existing) throw notFound('Book not found');
      const book = await repo.updateBook(existing.id, req.body);
      if (!book) throw notFound('Book not found');
      if (existing.coverUrl !== book.coverUrl) await removeUpload(existing.coverUrl);
      if (existing.backCoverUrl !== book.backCoverUrl) await removeUpload(existing.backCoverUrl);
      if (existing.pdfUrl !== book.pdfUrl) await removeUpload(existing.pdfUrl);
      res.json(book);
    } catch (err) {
      next(describeWriteError(req.body.slug, err));
    }
  },
);

/** Admin: delete a book. */
booksRouter.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const existing = await repo.getBookById(Number(req.params.id));
    if (!existing) throw notFound('Book not found');
    const ok = await repo.deleteBook(existing.id);
    if (!ok) throw notFound('Book not found');
    await Promise.all([
      removeUpload(existing.coverUrl),
      removeUpload(existing.backCoverUrl),
      removeUpload(existing.pdfUrl),
    ]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/** Admin: upload or replace the cover image. */
booksRouter.post(
  '/:id/cover',
  requireAuth,
  requireAdmin,
  numericId,
  coverUpload.single('cover'),
  async (req, res, next) => {
    try {
      if (!req.file) throw badRequest('Cover image is required');
      const id = Number(req.params.id);
      const existing = await repo.getBookById(id);
      if (!existing) throw notFound('Book not found');
      if (!(await hasValidSignature(req.file.path, 'cover'))) {
        throw badRequest('File content is not a supported image');
      }
      const book = await repo.setBookAsset(id, 'cover', coverUrlFor(req.file.filename));
      await removeUpload(existing.coverUrl);
      res.json(book);
    } catch (err) {
      await discardFile(req.file);
      next(err);
    }
  },
);

/** Admin: upload or replace the optional back cover image. */
booksRouter.post(
  '/:id/back-cover',
  requireAuth,
  requireAdmin,
  numericId,
  backCoverUpload.single('backCover'),
  async (req, res, next) => {
    try {
      if (!req.file) throw badRequest('Back cover image is required');
      const id = Number(req.params.id);
      const existing = await repo.getBookById(id);
      if (!existing) throw notFound('Book not found');
      if (!(await hasValidSignature(req.file.path, 'cover'))) {
        throw badRequest('File content is not a supported image');
      }
      const book = await repo.setBookAsset(id, 'backCover', backCoverUrlFor(req.file.filename));
      await removeUpload(existing.backCoverUrl);
      res.json(book);
    } catch (err) {
      await discardFile(req.file);
      next(err);
    }
  },
);

/** Admin: upload or replace the book PDF edition. */
booksRouter.post(
  '/:id/pdf',
  requireAuth,
  requireAdmin,
  numericId,
  pdfUpload.single('pdf'),
  async (req, res, next) => {
    try {
      if (!req.file) throw badRequest('PDF file is required');
      const id = Number(req.params.id);
      const existing = await repo.getBookById(id);
      if (!existing) throw notFound('Book not found');
      if (!(await hasValidSignature(req.file.path, 'pdf'))) {
        throw badRequest('File content is not a valid PDF');
      }
      const book = await repo.setBookAsset(id, 'pdf', pdfUrlFor(req.file.filename));
      await removeUpload(existing.pdfUrl);
      res.json(book);
    } catch (err) {
      await discardFile(req.file);
      next(err);
    }
  },
);

/** Admin: remove the cover image and fall back to the typographic cover. */
booksRouter.delete('/:id/cover', requireAuth, requireAdmin, numericId, async (req, res, next) => {
  try {
    const existing = await repo.getBookById(Number(req.params.id));
    if (!existing) throw notFound('Book not found');
    const book = await repo.setBookAsset(existing.id, 'cover', null);
    await removeUpload(existing.coverUrl);
    res.json(book);
  } catch (err) {
    next(err);
  }
});

/** Admin: remove the optional back cover image. */
booksRouter.delete(
  '/:id/back-cover',
  requireAuth,
  requireAdmin,
  numericId,
  async (req, res, next) => {
    try {
      const existing = await repo.getBookById(Number(req.params.id));
      if (!existing) throw notFound('Book not found');
      const book = await repo.setBookAsset(existing.id, 'backCover', null);
      await removeUpload(existing.backCoverUrl);
      res.json(book);
    } catch (err) {
      next(err);
    }
  },
);

/** Admin: remove the PDF edition. */
booksRouter.delete('/:id/pdf', requireAuth, requireAdmin, numericId, async (req, res, next) => {
  try {
    const existing = await repo.getBookById(Number(req.params.id));
    if (!existing) throw notFound('Book not found');
    const book = await repo.setBookAsset(existing.id, 'pdf', null);
    await removeUpload(existing.pdfUrl);
    res.json(book);
  } catch (err) {
    next(err);
  }
});
