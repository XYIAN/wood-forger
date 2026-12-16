import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Header } from './Header';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

describe('Header mobile menu', () => {
  it('is closed at first, opens on the menu button and closes after choosing a page', () => {
    render(<Header />);
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(button);
    const nav = screen.getByRole('navigation', { name: 'Mobile' });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(nav.querySelectorAll('a')).toHaveLength(5);

    fireEvent.click(nav.querySelectorAll('a')[1]);
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).toBeNull();
  });
});
