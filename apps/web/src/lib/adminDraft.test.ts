import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_BOOK_FORM } from '../components/admin/types';
import { formFromDraft, useAdminDraft } from './adminDraft';

describe('admin draft store', () => {
  beforeEach(() => {
    sessionStorage.clear();
    useAdminDraft.getState().clear();
  });

  it('keeps the form and the row being edited', () => {
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: 7,
      form: { ...EMPTY_BOOK_FORM, title: 'الرياضيات', slug: 'alryadyat' },
    });

    const draft = useAdminDraft.getState();
    expect(draft.tab).toBe('catalogue');
    expect(draft.editingId).toBe(7);
    expect(draft.form.title).toBe('الرياضيات');
    expect(draft.form.slug).toBe('alryadyat');
  });

  it('keeps picked files for the login detour but not in storage', () => {
    const file = new File(['cover'], 'cover.png', { type: 'image/png' });
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: null,
      form: { ...EMPTY_BOOK_FORM, title: 'x', coverFile: file, pdfFile: file },
    });

    expect(useAdminDraft.getState().form).not.toHaveProperty('coverFile');
    expect(formFromDraft(useAdminDraft.getState()).coverFile).toBe(file);

    const stored = JSON.parse(sessionStorage.getItem('maktaba-admin-draft') ?? '{}');
    expect(stored.state.files.cover).toBeNull();
  });

  it('survives a reload through sessionStorage', () => {
    useAdminDraft.getState().save({
      tab: 'catalogue',
      editingId: null,
      form: { ...EMPTY_BOOK_FORM, title: 'Saved draft' },
    });

    const stored = JSON.parse(sessionStorage.getItem('maktaba-admin-draft') ?? '{}');
    expect(stored.state.form.title).toBe('Saved draft');
  });

  it('clears the draft on sign out', () => {
    useAdminDraft.getState().save({
      tab: 'orders',
      editingId: 3,
      form: { ...EMPTY_BOOK_FORM, title: 'x' },
    });
    useAdminDraft.getState().clear();

    expect(useAdminDraft.getState().tab).toBe('overview');
    expect(useAdminDraft.getState().editingId).toBeNull();
    expect(useAdminDraft.getState().form.title).toBe('');
  });
});
