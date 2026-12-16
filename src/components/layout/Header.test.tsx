import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Header } from './Header';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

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

  it('moves focus in, closes on Escape and returns focus to the button', () => {
    pathname = '/';
    render(<Header />);
    const button = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(button);
    const nav = screen.getByRole('navigation', { name: 'Mobile' });
    expect(document.activeElement).toBe(nav.querySelector('a'));
    expect(button.getAttribute('aria-controls')).toBe('mobile-nav');

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).toBeNull();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute('aria-controls')).toBeNull();
  });

  it('closes when the route changes (logo link, Back button) and has no button inside a link', () => {
    pathname = '/';
    const { rerender } = render(<Header />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const nav = screen.getByRole('navigation', { name: 'Mobile' });
    expect(nav.querySelectorAll('button')).toHaveLength(0);

    pathname = '/orders';
    rerender(<Header />);
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).toBeNull();
  });
});
