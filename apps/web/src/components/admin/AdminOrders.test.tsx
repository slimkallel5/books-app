import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Order } from '@maktaba/shared';
import { AdminOrders } from './AdminOrders';

const order: Order = {
  id: 1,
  orderNo: 'MK-ABC123',
  name: 'Sara Trabelsi',
  phone: '+216 21 000 000',
  city: 'Sousse',
  address: '5 Rue de la Plage',
  subtotalMillimes: 10000,
  discountMillimes: 0,
  totalMillimes: 10000,
  status: 'pending',
  createdAt: '2026-01-01T00:00:00.000Z',
  items: [
    {
      bookId: 11,
      title: 'Maths 6',
      color: '#b84a62',
      qty: 1,
      unitPriceMillimes: 10000,
      lineTotalMillimes: 10000,
    },
  ],
};

const noop = () => {};

describe('AdminOrders', () => {
  it('shows the customer contact details for an order', async () => {
    const user = userEvent.setup();
    render(
      <AdminOrders
        orders={[order]}
        loading={false}
        query=""
        onQuery={noop}
        status="all"
        onStatus={noop}
      />,
    );

    await user.click(screen.getByRole('button', { name: /view customer details/i }));

    const dialog = screen.getByRole('dialog', { name: 'Customer details' });
    expect(dialog).toHaveTextContent('Sara Trabelsi');
    expect(dialog).toHaveTextContent('+216 21 000 000');
    expect(dialog).toHaveTextContent('Sousse');
    expect(dialog).toHaveTextContent('5 Rue de la Plage');
  });
});
