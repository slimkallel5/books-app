import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { EMPTY_BOOK_FORM, type AdminTab, type BookFormState } from '../components/admin/types';

/** Drafts drop the picked files: `File` objects cannot be serialised. */
export type DraftBookForm = Omit<BookFormState, 'coverFile' | 'backCoverFile' | 'pdfFile'>;

export interface DraftFiles {
  cover: File | null;
  backCover: File | null;
  pdf: File | null;
}

const NO_FILES: DraftFiles = { cover: null, backCover: null, pdf: null };

function stripFiles(form: BookFormState): DraftBookForm {
  const { coverFile, backCoverFile, pdfFile, ...fields } = form;
  void coverFile;
  void backCoverFile;
  void pdfFile;
  return fields;
}

const EMPTY_DRAFT_FORM = stripFiles(EMPTY_BOOK_FORM);

interface AdminDraftState {
  tab: AdminTab;
  editingId: number | null;
  form: DraftBookForm;
  /** Held in memory only, so a login detour does not force re-picking a file. */
  files: DraftFiles;
  save: (draft: { tab: AdminTab; editingId: number | null; form: BookFormState }) => void;
  clear: () => void;
}

/**
 * Keeps the book form across the login detour taken when the access token
 * expires. Scoped to the tab session so an abandoned draft does not linger.
 */
export const useAdminDraft = create<AdminDraftState>()(
  persist(
    (set) => ({
      tab: 'overview',
      editingId: null,
      form: EMPTY_DRAFT_FORM,
      files: NO_FILES,
      save: ({ tab, editingId, form }) =>
        set({
          tab,
          editingId,
          form: stripFiles(form),
          files: {
            cover: form.coverFile,
            backCover: form.backCoverFile,
            pdf: form.pdfFile,
          },
        }),
      clear: () =>
        set({ tab: 'overview', editingId: null, form: EMPTY_DRAFT_FORM, files: NO_FILES }),
    }),
    {
      name: 'maktaba-admin-draft',
      storage: createJSONStorage(() => sessionStorage),
      // Files survive route changes in memory but never reach sessionStorage.
      partialize: (state) => ({ ...state, files: NO_FILES }),
    },
  ),
);

/** Rebuild the live form from a persisted draft and the in-memory picked files. */
export function formFromDraft(draft: Pick<AdminDraftState, 'form' | 'files'>): BookFormState {
  return {
    ...draft.form,
    coverFile: draft.files.cover,
    backCoverFile: draft.files.backCover,
    pdfFile: draft.files.pdf,
  };
}
