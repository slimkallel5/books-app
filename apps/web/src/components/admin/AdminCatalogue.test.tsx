import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SLUG_RULE_MESSAGE } from '@maktaba/shared';
import { AdminCatalogue } from './AdminCatalogue';
import { EMPTY_BOOK_FORM, type BookFormState } from './types';
import type { ApiErrorDetails } from '../../lib/api';

const noop = () => {};

function Harness({
  initial = EMPTY_BOOK_FORM,
  error = null,
  fieldErrors = null,
}: {
  initial?: BookFormState;
  error?: string | null;
  fieldErrors?: ApiErrorDetails | null;
}) {
  const [form, setForm] = useState<BookFormState>(initial);
  return (
    <AdminCatalogue
      books={[]}
      total={0}
      loading={false}
      query=""
      onQuery={noop}
      levelFilter="all"
      onLevelFilter={noop}
      form={form}
      onFormChange={setForm}
      editingId={null}
      busy={false}
      error={error}
      fieldErrors={fieldErrors}
      confirmingId={null}
      onConfirmingId={noop}
      onSubmit={(e: React.FormEvent) => e.preventDefault()}
      onEdit={noop}
      onDelete={noop}
      onCancel={noop}
    />
  );
}

describe('AdminCatalogue', () => {
  it('shows the per-field message returned by the API next to the field', () => {
    render(
      <Harness
        fieldErrors={{ slug: [SLUG_RULE_MESSAGE] }}
        error={`Validation failed — slug: ${SLUG_RULE_MESSAGE}`}
      />,
    );

    const slugField = screen.getByLabelText('Slug').closest('.field');
    expect(slugField).toHaveTextContent(SLUG_RULE_MESSAGE);
    expect(screen.getByText(/Validation failed/)).toHaveClass('err');
  });

  it('derives the slug from the title while the slug is untouched', async () => {
    render(<Harness />);
    await userEvent.type(screen.getByLabelText('Title'), 'Mon Livre 2');

    expect(screen.getByLabelText('Slug')).toHaveValue('mon-livre-2');
  });

  it('keeps a hand-written slug when the title changes', async () => {
    render(<Harness initial={{ ...EMPTY_BOOK_FORM, slug: 'my-slug' }} />);
    await userEvent.type(screen.getByLabelText('Title'), 'A');

    expect(screen.getByLabelText('Slug')).toHaveValue('my-slug');
  });

  it('normalises typed slug characters instead of sending them to the API', async () => {
    render(<Harness />);
    await userEvent.type(screen.getByLabelText('Slug'), 'Maths_1');

    expect(screen.getByLabelText('Slug')).toHaveValue('maths-1');
  });

  it('clears an existing back cover so the update can remove it', async () => {
    const { container } = render(
      <Harness
        initial={{ ...EMPTY_BOOK_FORM, backCoverUrl: '/uploads/covers/back-1.png' }}
      />,
    );
    expect(container.querySelector('.asset-thumb')).not.toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(container.querySelector('.asset-thumb')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull();
  });
});
