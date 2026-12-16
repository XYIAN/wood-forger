import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InventoryDialog } from './InventoryDialog';
import { inventoryStore } from '@/hooks/useInventory';

const noop = () => {};

describe('InventoryDialog form state', () => {
  it('fills the form from the edited item', () => {
    const item = inventoryStore.getSnapshot()[0];
    render(<InventoryDialog visible onHide={noop} item={item} mode="edit" />);
    expect(screen.getByDisplayValue(item.dimensions)).toBeTruthy();
  });

  it('starts empty again when reopened in add mode after an edit', () => {
    const item = inventoryStore.getSnapshot()[0];
    const { rerender } = render(<InventoryDialog visible onHide={noop} item={item} mode="edit" />);
    rerender(<InventoryDialog visible={false} onHide={noop} item={item} mode="edit" />);
    rerender(<InventoryDialog visible onHide={noop} mode="add" />);
    expect(screen.queryByDisplayValue(item.dimensions)).toBeNull();
  });
});
