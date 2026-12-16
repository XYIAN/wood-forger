'use client';

import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { useInventory } from '@/hooks/useInventory';
import { useOrders } from '@/hooks/useOrders';
import type { InventoryItem } from '@/types/inventory';
import type { OrderItem } from '@/types/order';
import { localDateString } from '@/utils';

interface OrderDialogProps {
  visible: boolean;
  onHide: () => void;
}

const itemLabel = (item: InventoryItem, left: number) =>
  `${item.species.name} ${item.dimensions} (${left} in stock)`;

/** Remounts the form (and so clears it) every time the dialog is opened. */
export function OrderDialog(props: OrderDialogProps) {
  return <OrderDialogBody key={props.visible ? 'open' : 'closed'} {...props} />;
}

function OrderDialogBody({ visible, onHide }: OrderDialogProps) {
  const { addOrder } = useOrders();
  const { inventory } = useInventory();
  const [customer, setCustomer] = useState('');
  const [notes, setNotes] = useState('');
  const [total, setTotal] = useState<number | null>(null);
  const [lines, setLines] = useState<OrderItem[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [pickedQty, setPickedQty] = useState<number>(1);
  const [error, setError] = useState('');

  // Stock already claimed by the lines of this order, per inventory item.
  const claimed = (id: string) =>
    lines.filter(line => line.item.id === id).reduce((sum, line) => sum + line.quantity, 0);
  const available = (item: InventoryItem) => item.quantity - claimed(item.id);
  const options = inventory.filter(item => available(item) > 0);
  const picked = inventory.find(item => item.id === pickedId);

  const addLine = () => {
    if (!picked || pickedQty < 1) return;
    if (pickedQty > available(picked)) {
      setError(`Only ${available(picked)} of ${picked.species.name} ${picked.dimensions} left in stock.`);
      return;
    }
    setError('');
    setLines(prev => {
      const existing = prev.find(line => line.item.id === picked.id);
      return existing
        ? prev.map(line =>
            line.item.id === picked.id ? { ...line, quantity: line.quantity + pickedQty } : line
          )
        : [...prev, { item: picked, quantity: pickedQty }];
    });
    setPickedId(null);
    setPickedQty(1);
  };

  const handleSubmit = () => {
    if (!customer.trim() || total === null || total <= 0) {
      setError('Enter a customer name and a total above zero.');
      return;
    }
    addOrder({
      customer: customer.trim(),
      items: lines,
      total,
      date: localDateString(),
      status: 'pending',
      notes: notes.trim() || undefined,
    });
    onHide();
  };

  const footer = (
    <div className="flex gap-2 justify-end">
      <Button label="Cancel" icon="pi pi-times" className="p-button-text" onClick={onHide} />
      <Button label="Add Order" icon="pi pi-check" onClick={handleSubmit} />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header="Add Order"
      footer={footer}
      className="w-full max-w-lg"
      modal
      closeOnEscape
      closable
    >
      <div className="space-y-4 p-4">
        <div className="field">
          <label htmlFor="order-customer" className="block text-sm font-medium text-amber-200 mb-2">
            Customer
          </label>
          <InputText
            id="order-customer"
            value={customer}
            onChange={e => setCustomer(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="field">
          <label className="block text-sm font-medium text-amber-200 mb-2">
            Wood from inventory (optional, taken out of stock when the order is added)
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            <Dropdown
              value={pickedId}
              onChange={e => setPickedId(e.value)}
              options={options}
              optionValue="id"
              optionLabel="dimensions"
              itemTemplate={(item: InventoryItem) => itemLabel(item, available(item))}
              valueTemplate={(item: InventoryItem | null) =>
                item ? itemLabel(item, available(item)) : 'Pick an item'
              }
              placeholder="Pick an item"
              className="w-full"
              aria-label="Inventory item"
            />
            <InputNumber
              value={pickedQty}
              onValueChange={e => setPickedQty(e.value || 1)}
              min={1}
              showButtons
              inputClassName="w-16"
              aria-label="Quantity"
            />
            <Button
              icon="pi pi-plus"
              aria-label="Add line"
              className="p-button-sm"
              disabled={!picked}
              onClick={addLine}
            />
          </div>
          {lines.length > 0 && (
            <ul className="mt-3 space-y-2">
              {lines.map(line => (
                <li
                  key={line.item.id}
                  className="flex items-center justify-between text-sm text-amber-100/90"
                >
                  <span>
                    {line.quantity} × {line.item.species.name} {line.item.dimensions}
                  </span>
                  <Button
                    icon="pi pi-times"
                    aria-label={`Remove ${line.item.species.name} ${line.item.dimensions}`}
                    className="p-button-text p-button-danger p-button-sm"
                    onClick={() => setLines(prev => prev.filter(l => l.item.id !== line.item.id))}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="field">
          <label htmlFor="order-total" className="block text-sm font-medium text-amber-200 mb-2">
            Total charged
          </label>
          <InputNumber
            inputId="order-total"
            value={total}
            onValueChange={e => setTotal(e.value ?? null)}
            min={0}
            mode="currency"
            currency="USD"
            className="w-full"
          />
        </div>

        <div className="field">
          <label htmlFor="order-notes" className="block text-sm font-medium text-amber-200 mb-2">
            Notes
          </label>
          <InputTextarea
            id="order-notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
