import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { OrderManager } from './index';
import { ordersStore } from '@/hooks/useOrders';

describe('OrderManager', () => {
  it('Add Order creates a pending order from the dialog', () => {
    render(<OrderManager />);
    const before = ordersStore.getSnapshot().length;
    fireEvent.click(screen.getByRole('button', { name: /add order/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Customer'), { target: { value: 'Pat Doe' } });
    fireEvent.change(within(dialog).getByLabelText('Total charged'), { target: { value: '$40.00' } });
    fireEvent.blur(within(dialog).getByLabelText('Total charged'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Order' }));

    const orders = ordersStore.getSnapshot();
    expect(orders).toHaveLength(before + 1);
    expect(orders[orders.length - 1]).toMatchObject({
      customer: 'Pat Doe',
      total: 40,
      status: 'pending',
    });
    expect(screen.getByText('Pat Doe')).toBeTruthy();
  });

  it('refuses an order with no customer', () => {
    render(<OrderManager />);
    const before = ordersStore.getSnapshot().length;
    fireEvent.click(screen.getByRole('button', { name: /add order/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add Order' }));
    expect(ordersStore.getSnapshot()).toHaveLength(before);
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('lists the newest order first', () => {
    render(<OrderManager />);
    expect(screen.getAllByRole('heading', { level: 3 })[0].textContent).toBe('Robert Davis');
  });

  it('View Details shows the order (newest first, so the first one is Robert Davis)', () => {
    render(<OrderManager />);
    fireEvent.click(screen.getAllByRole('button', { name: 'View Details' })[0]);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Order for Robert Davis/)).toBeTruthy();
    expect(within(dialog).getByText(/No inventory items attached/)).toBeTruthy();
  });

  it('Delete removes the order after confirming, and keeps it when declined', () => {
    render(<OrderManager />);
    const before = ordersStore.getSnapshot().length;
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(ordersStore.getSnapshot()).toHaveLength(before);

    vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(ordersStore.getSnapshot()).toHaveLength(before - 1);
  });
});
