import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { storageKey } from '@/lib/persistentStore';
import { useInventory } from './useInventory';

const oak = { id: 'oak', name: 'Oak', color: '#bfa76f' };
const stored = () => JSON.parse(window.localStorage.getItem(storageKey('inventory'))!);

describe('useInventory', () => {
  it('starts with the six sample items and eight species', () => {
    const { result } = renderHook(() => useInventory());
    expect(result.current.inventory).toHaveLength(6);
    expect(result.current.species).toHaveLength(8);
  });

  it('adds an item with a new id and stores it', () => {
    const { result } = renderHook(() => useInventory());

    act(() =>
      result.current.addItem({ species: oak, dimensions: '1x1x1ft', quantity: 4, cost: 2 })
    );

    expect(result.current.inventory).toHaveLength(7);
    const added = result.current.inventory[6];
    expect(added).toMatchObject({ dimensions: '1x1x1ft', quantity: 4, cost: 2 });
    expect(added.id).toEqual(expect.any(String));
    expect(result.current.inventory.filter(item => item.id === added.id)).toHaveLength(1);
    expect(stored()).toHaveLength(7);
  });

  it('edits an item and leaves the others alone', () => {
    const { result } = renderHook(() => useInventory());
    const [first, second] = result.current.inventory;

    act(() => result.current.updateItem(first.id, { quantity: 99, location: 'Rack Z' }));

    expect(result.current.inventory[0]).toMatchObject({
      id: first.id,
      dimensions: first.dimensions,
      quantity: 99,
      location: 'Rack Z',
    });
    expect(result.current.inventory[1]).toEqual(second);
    expect(stored()[0].quantity).toBe(99);
  });

  it('deletes an item', () => {
    const { result } = renderHook(() => useInventory());
    const first = result.current.inventory[0];

    act(() => result.current.deleteItem(first.id));

    expect(result.current.inventory).toHaveLength(5);
    expect(result.current.inventory.some(item => item.id === first.id)).toBe(false);
    expect(stored()).toHaveLength(5);
  });

  it('shares one list between every component that uses the hook', () => {
    // The dialog and the table each call the hook; a save in one must show in the other.
    const dialog = renderHook(() => useInventory());
    const table = renderHook(() => useInventory());

    act(() =>
      dialog.result.current.addItem({ species: oak, dimensions: 'shared', quantity: 1, cost: 1 })
    );

    expect(table.result.current.inventory.some(item => item.dimensions === 'shared')).toBe(true);
  });

  it('loads stored edits after a reload', async () => {
    const { result } = renderHook(() => useInventory());
    act(() => result.current.deleteItem(result.current.inventory[0].id));

    // A reload: fresh modules, same localStorage.
    vi.resetModules();
    const reloaded = await import('./useInventory');
    const after = renderHook(() => reloaded.useInventory());

    expect(after.result.current.inventory).toHaveLength(5);
  });
});
