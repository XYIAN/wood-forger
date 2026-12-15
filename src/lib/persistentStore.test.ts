import { describe, expect, it, vi } from 'vitest';
import { createPersistentStore, storageKey, STORAGE_VERSION } from './persistentStore';

interface Row {
  id: string;
  n: number;
}

const initial: Row[] = [{ id: 'a', n: 1 }];

describe('createPersistentStore', () => {
  it('uses a versioned storage key', () => {
    expect(storageKey('things')).toBe(`wood-forger:v${STORAGE_VERSION}:things`);
    expect(createPersistentStore<Row>('things', initial).key).toBe('wood-forger:v1:things');
  });

  it('starts from the initial list and stores nothing until a change', () => {
    const store = createPersistentStore<Row>('t1', initial);
    expect(store.getSnapshot()).toBe(initial);
    expect(window.localStorage.getItem(store.key)).toBeNull();
  });

  it('always serves the initial list as the server snapshot', () => {
    window.localStorage.setItem(storageKey('t2'), JSON.stringify([{ id: 'z', n: 9 }]));
    const store = createPersistentStore<Row>('t2', initial);
    expect(store.getServerSnapshot()).toBe(initial);
    expect(store.getSnapshot()).toEqual([{ id: 'z', n: 9 }]);
  });

  it('writes changes to localStorage and notifies subscribers', () => {
    const store = createPersistentStore<Row>('t3', initial);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.set(prev => [...prev, { id: 'b', n: 2 }]);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.localStorage.getItem(store.key)!)).toEqual([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
    ]);

    unsubscribe();
    store.set(prev => prev);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('returns a stable snapshot between changes', () => {
    const store = createPersistentStore<Row>('t4', initial);
    store.set(prev => [...prev, { id: 'b', n: 2 }]);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it('falls back to the initial list when the stored JSON is corrupt', () => {
    window.localStorage.setItem(storageKey('t5'), '{not json');
    const store = createPersistentStore<Row>('t5', initial);
    expect(store.getSnapshot()).toBe(initial);
  });

  it.each([
    ['an object', '{"id":"a"}'],
    ['null', 'null'],
    ['a list of non-records', '[1,2,3]'],
    ['records without a string id', '[{"id":5}]'],
  ])('falls back to the initial list when the stored value is %s', (_label, raw) => {
    window.localStorage.setItem(storageKey('t6'), raw);
    const store = createPersistentStore<Row>('t6', initial);
    expect(store.getSnapshot()).toBe(initial);
  });

  it('ignores data stored under another version of the key', () => {
    window.localStorage.setItem('wood-forger:v0:t7', JSON.stringify([{ id: 'old', n: 0 }]));
    const store = createPersistentStore<Row>('t7', initial);
    expect(store.getSnapshot()).toBe(initial);
  });

  it('keeps the change in memory when localStorage refuses the write', () => {
    const store = createPersistentStore<Row>('t8', initial);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(() => store.set(prev => [...prev, { id: 'b', n: 2 }])).not.toThrow();
    expect(store.getSnapshot()).toHaveLength(2);
  });

  it('reset restores the initial list and removes the stored copy', () => {
    const store = createPersistentStore<Row>('t9', initial);
    store.set(() => []);
    expect(window.localStorage.getItem(store.key)).toBe('[]');

    store.reset();

    expect(store.getSnapshot()).toBe(initial);
    expect(window.localStorage.getItem(store.key)).toBeNull();
  });

  it('picks up a change made in another tab', () => {
    const store = createPersistentStore<Row>('t10', initial);
    const listener = vi.fn();
    store.subscribe(listener);
    expect(store.getSnapshot()).toBe(initial);

    window.localStorage.setItem(store.key, JSON.stringify([{ id: 'other-tab', n: 7 }]));
    window.dispatchEvent(new StorageEvent('storage', { key: store.key }));

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toEqual([{ id: 'other-tab', n: 7 }]);
  });
});
