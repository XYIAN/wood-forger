import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useInventory } from '@/hooks/useInventory';
import { useOrders } from '@/hooks/useOrders';
import { useProjects } from '@/hooks/useProjects';
import { Footer } from './Footer';

function useAll() {
  return { inventory: useInventory(), projects: useProjects(), orders: useOrders() };
}

function changeEverything() {
  const all = renderHook(() => useAll());
  act(() => {
    all.result.current.inventory.deleteItem(all.result.current.inventory.inventory[0].id);
    all.result.current.projects.deleteProject(all.result.current.projects.projects[0].id);
    all.result.current.orders.deleteOrder(all.result.current.orders.orders[0].id);
  });
  expect(all.result.current.inventory.inventory).toHaveLength(5);
  return all;
}

describe('Footer', () => {
  it('says where the data lives', () => {
    render(<Footer />);
    expect(screen.getByText(/saved in this browser only/i)).toBeTruthy();
  });

  it('"Reset sample data" restores all three lists and clears storage after confirming', () => {
    const all = changeEverything();
    expect(window.localStorage.length).toBe(3);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: /reset sample data/i }));

    expect(all.result.current.inventory.inventory).toHaveLength(6);
    expect(all.result.current.projects.projects).toHaveLength(6);
    expect(all.result.current.orders.orders).toHaveLength(6);
    expect(window.localStorage.length).toBe(0);
  });

  it('does nothing when the confirmation is declined', () => {
    const all = changeEverything();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<Footer />);

    fireEvent.click(screen.getByRole('button', { name: /reset sample data/i }));

    expect(all.result.current.inventory.inventory).toHaveLength(5);
    expect(window.localStorage.length).toBe(3);
  });
});
