import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { storageKey } from '@/lib/persistentStore';
import type { Order } from '@/types/order';
import { useInventory } from './useInventory';
import { newestFirst, useOrders } from './useOrders';

const stored = (name: string) => JSON.parse(window.localStorage.getItem(storageKey(name))!);
const draft: Omit<Order, 'id'> = {
  customer: 'Test Customer',
  items: [],
  total: 42,
  date: '2026-01-01',
  status: 'pending',
};

describe('useOrders', () => {
  it('starts with the six sample orders', () => {
    const { result } = renderHook(() => useOrders());
    expect(result.current.orders).toHaveLength(6);
  });

  it('adds an order and stores it', () => {
    const { result } = renderHook(() => useOrders());

    act(() => result.current.addOrder(draft));

    expect(result.current.orders).toHaveLength(7);
    expect(result.current.orders[6]).toMatchObject(draft);
    expect(result.current.orders[6].id).toEqual(expect.any(String));
    expect(stored('orders')).toHaveLength(7);
  });

  it('edits an order', () => {
    const { result } = renderHook(() => useOrders());
    const first = result.current.orders[0];

    act(() => result.current.updateOrder(first.id, { total: 500, notes: 'changed' }));

    expect(result.current.orders[0]).toMatchObject({
      id: first.id,
      customer: first.customer,
      total: 500,
      notes: 'changed',
    });
    expect(stored('orders')[0].total).toBe(500);
  });

  it('deletes an order', () => {
    const { result } = renderHook(() => useOrders());
    const first = result.current.orders[0];

    act(() => result.current.deleteOrder(first.id));

    expect(result.current.orders).toHaveLength(5);
    expect(result.current.orders.some(order => order.id === first.id)).toBe(false);
  });

  it('processes a pending order', () => {
    const { result } = renderHook(() => useOrders());
    const pending = result.current.orders.find(order => order.status === 'pending')!;

    act(() => result.current.processOrder(pending.id));

    expect(result.current.orders.find(order => order.id === pending.id)!.status).toBe('completed');
  });

  describe('stock', () => {
    it('an order deducts its line items from inventory stock', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const [oak, walnut, maple] = inventory.result.current.inventory;

      act(() =>
        orders.result.current.addOrder({
          ...draft,
          items: [
            { item: oak, quantity: 5 },
            { item: walnut, quantity: 1 },
          ],
        })
      );

      const after = inventory.result.current.inventory;
      expect(after.find(item => item.id === oak.id)!.quantity).toBe(oak.quantity - 5);
      expect(after.find(item => item.id === walnut.id)!.quantity).toBe(walnut.quantity - 1);
      expect(after.find(item => item.id === maple.id)!.quantity).toBe(maple.quantity);
      expect(stored('inventory').find((item: { id: string }) => item.id === oak.id).quantity).toBe(
        oak.quantity - 5
      );
    });

    it('adds up repeated lines for the same item', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const oak = inventory.result.current.inventory[0];

      act(() =>
        orders.result.current.addOrder({
          ...draft,
          items: [
            { item: oak, quantity: 2 },
            { item: oak, quantity: 3 },
          ],
        })
      );

      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity - 5);
    });

    it('never takes stock below zero', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const oak = inventory.result.current.inventory[0];

      act(() =>
        orders.result.current.addOrder({
          ...draft,
          items: [{ item: oak, quantity: oak.quantity + 100 }],
        })
      );

      expect(inventory.result.current.inventory[0].quantity).toBe(0);
    });

    it('leaves inventory alone for an order without items or for an unknown item', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const before = inventory.result.current.inventory;
      const ghost = { ...before[0], id: 'not-in-stock' };

      act(() => orders.result.current.addOrder(draft));
      act(() =>
        orders.result.current.addOrder({ ...draft, items: [{ item: ghost, quantity: 3 }] })
      );

      expect(inventory.result.current.inventory.map(item => item.quantity)).toEqual(
        before.map(item => item.quantity)
      );
    });

    it('processing an order does not deduct again', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const oak = inventory.result.current.inventory[0];

      act(() => orders.result.current.addOrder({ ...draft, items: [{ item: oak, quantity: 2 }] }));
      const added = orders.result.current.orders.at(-1)!;
      act(() => orders.result.current.processOrder(added.id));

      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity - 2);
    });

    it('deleting a pending order puts its wood back; deleting a completed one does not', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const oak = inventory.result.current.inventory[0];

      act(() => orders.result.current.addOrder({ ...draft, items: [{ item: oak, quantity: 3 }] }));
      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity - 3);
      const pending = orders.result.current.orders.at(-1)!;
      act(() => orders.result.current.deleteOrder(pending.id));
      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity);

      act(() => orders.result.current.addOrder({ ...draft, items: [{ item: oak, quantity: 3 }] }));
      const done = orders.result.current.orders.at(-1)!;
      act(() => orders.result.current.processOrder(done.id));
      act(() => orders.result.current.deleteOrder(done.id));
      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity - 3);
    });

    it('deleting a cancelled order returns its wood too', () => {
      const inventory = renderHook(() => useInventory());
      const orders = renderHook(() => useOrders());
      const oak = inventory.result.current.inventory[0];
      act(() =>
        orders.result.current.addOrder({
          ...draft,
          status: 'cancelled',
          items: [{ item: oak, quantity: 2 }],
        })
      );
      act(() => orders.result.current.deleteOrder(orders.result.current.orders.at(-1)!.id));
      expect(inventory.result.current.inventory[0].quantity).toBe(oak.quantity);
    });
  });

  describe('newestFirst', () => {
    it('sorts by date, newest first, and the later-added order first on the same date', () => {
      const make = (id: string, date: string): Order => ({ ...draft, id, date });
      const sorted = newestFirst([
        make('a', '2026-01-01'),
        make('b', '2026-01-03'),
        make('c', '2026-01-03'),
      ]);
      expect(sorted.map(o => o.id)).toEqual(['c', 'b', 'a']);
    });
  });
});
