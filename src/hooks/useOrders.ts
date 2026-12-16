'use client';

import { useSyncExternalStore } from 'react';
import type { Order, OrderItem } from '@/types/order';
import { v4 as uuidv4 } from 'uuid';
import { createPersistentStore } from '@/lib/persistentStore';
import { inventoryStore } from './useInventory';

const sampleOrders: Order[] = [
  {
    id: 'sample-order-sarah-johnson',
    customer: 'Sarah Johnson',
    items: [],
    total: 85,
    date: '2024-02-15',
    status: 'pending',
    notes: 'Custom engraving requested on the cutting board. Will pick up on Saturday.',
  },
  {
    id: 'sample-order-mike-chen',
    customer: 'Mike Chen',
    items: [],
    total: 120,
    date: '2024-02-14',
    status: 'completed',
    notes: 'Shipped via UPS. Customer very happy with the quality.',
  },
  {
    id: 'sample-order-lisa-rodriguez',
    customer: 'Lisa Rodriguez',
    items: [],
    total: 65,
    date: '2024-02-13',
    status: 'completed',
    notes: 'Local pickup. Cash payment received.',
  },
  {
    id: 'sample-order-david-thompson',
    customer: 'David Thompson',
    items: [],
    total: 95,
    date: '2024-02-16',
    status: 'pending',
    notes: 'Requested natural finish, no stains. Will call when ready.',
  },
  {
    id: 'sample-order-emily-wilson',
    customer: 'Emily Wilson',
    items: [],
    total: 150,
    date: '2024-02-12',
    status: 'completed',
    notes: 'Wedding gift for friends. Shipped to California.',
  },
  {
    id: 'sample-order-robert-davis',
    customer: 'Robert Davis',
    items: [],
    total: 75,
    date: '2024-02-17',
    status: 'pending',
    notes: 'Needs by next Friday for birthday party.',
  },
];

export const ordersStore = createPersistentStore<Order>('orders', sampleOrders);

/** Takes each line item's quantity out of inventory stock, never below zero. */
function deductStock(items: OrderItem[]) {
  if (items.length === 0) return;
  inventoryStore.set(prev =>
    prev.map(stockItem => {
      const ordered = items
        .filter(line => line.item.id === stockItem.id)
        .reduce((sum, line) => sum + line.quantity, 0);
      if (ordered <= 0) return stockItem;
      return { ...stockItem, quantity: Math.max(0, stockItem.quantity - ordered) };
    })
  );
}

/** Puts a cancelled or pending order's line items back into inventory stock. */
function restoreStock(items: OrderItem[]) {
  if (items.length === 0) return;
  inventoryStore.set(prev =>
    prev.map(stockItem => {
      const returned = items
        .filter(line => line.item.id === stockItem.id)
        .reduce((sum, line) => sum + line.quantity, 0);
      return returned > 0 ? { ...stockItem, quantity: stockItem.quantity + returned } : stockItem;
    })
  );
}

/** Newest order first: by date, and for the same date the one added last. */
export function newestFirst(orders: Order[]): Order[] {
  return orders
    .map((order, index) => ({ order, index }))
    .sort((a, b) => b.order.date.localeCompare(a.order.date) || b.index - a.index)
    .map(entry => entry.order);
}

export function useOrders() {
  const orders = useSyncExternalStore(
    ordersStore.subscribe,
    ordersStore.getSnapshot,
    ordersStore.getServerSnapshot
  );

  function addOrder(order: Omit<Order, 'id'>) {
    const newOrder = { ...order, id: uuidv4() };
    ordersStore.set(prev => [...prev, newOrder]);
    deductStock(newOrder.items);
  }

  function updateOrder(id: string, updates: Partial<Order>) {
    ordersStore.set(prev =>
      prev.map(order => (order.id === id ? { ...order, ...updates } : order))
    );
  }

  /** A pending or cancelled order gives its wood back; a completed order was fulfilled, so it does not. */
  function deleteOrder(id: string) {
    const order = ordersStore.getSnapshot().find(o => o.id === id);
    if (!order) return;
    ordersStore.set(prev => prev.filter(o => o.id !== id));
    if (order.status !== 'completed') restoreStock(order.items);
  }

  function processOrder(id: string) {
    ordersStore.set(prev =>
      prev.map(order => (order.id === id ? { ...order, status: 'completed' } : order))
    );
  }

  return {
    orders,
    addOrder,
    updateOrder,
    deleteOrder,
    processOrder,
  };
}
