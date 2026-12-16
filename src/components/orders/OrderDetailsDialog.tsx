'use client';

import React from 'react';
import { Dialog } from 'primereact/dialog';
import type { Order } from '@/types/order';
import { formatMoney } from '@/utils';

interface OrderDetailsDialogProps {
  order: Order | null;
  onHide: () => void;
}

export function OrderDetailsDialog({ order, onHide }: OrderDetailsDialogProps) {
  return (
    <Dialog
      visible={order !== null}
      onHide={onHide}
      header={order ? `Order for ${order.customer}` : 'Order'}
      className="w-full max-w-md"
      modal
      closeOnEscape
      closable
    >
      {order && (
        <dl className="space-y-3 p-4 text-sm text-amber-100/90">
          <div>
            <dt className="font-medium text-amber-200">Status</dt>
            <dd>{order.status}</dd>
          </div>
          <div>
            <dt className="font-medium text-amber-200">Date</dt>
            <dd>{order.date}</dd>
          </div>
          <div>
            <dt className="font-medium text-amber-200">Total</dt>
            <dd>{formatMoney(order.total)}</dd>
          </div>
          <div>
            <dt className="font-medium text-amber-200">Wood</dt>
            <dd>
              {order.items.length === 0 ? (
                'No inventory items attached to this order.'
              ) : (
                <ul>
                  {order.items.map(line => (
                    <li key={line.item.id}>
                      {line.quantity} × {line.item.species.name} {line.item.dimensions}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
          {order.notes && (
            <div>
              <dt className="font-medium text-amber-200">Notes</dt>
              <dd className="italic">{order.notes}</dd>
            </div>
          )}
        </dl>
      )}
    </Dialog>
  );
}
