/**
 * A tiny external store that mirrors a list to localStorage.
 *
 * - Hydration-safe: components read it with `useSyncExternalStore`, whose server
 *   snapshot is always the initial (sample) list, so the server HTML and the first
 *   client render match. Stored data is applied right after hydration.
 * - One store per list, shared by every component that uses the hook.
 * - Tolerant: missing, corrupt or wrongly shaped stored data falls back to the
 *   initial list, and a failing `setItem` (quota, private mode) keeps the change
 *   in memory.
 */

/** Bump when the stored shape changes; old keys are then simply ignored. */
export const STORAGE_VERSION = 1;
export const STORAGE_PREFIX = 'wood-forger';

export function storageKey(name: string): string {
  return `${STORAGE_PREFIX}:v${STORAGE_VERSION}:${name}`;
}

export interface PersistentStore<T> {
  readonly key: string;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T[];
  getServerSnapshot: () => T[];
  set: (updater: (prev: T[]) => T[]) => void;
  reset: () => void;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage ?? null;
  } catch {
    // Access can throw when storage is blocked.
    return null;
  }
}

function isRecordList(value: unknown): value is Array<{ id: string }> {
  return (
    Array.isArray(value) &&
    value.every(
      entry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as { id?: unknown }).id === 'string'
    )
  );
}

export function createPersistentStore<T extends { id: string }>(
  name: string,
  initial: T[]
): PersistentStore<T> {
  const key = storageKey(name);
  const listeners = new Set<() => void>();
  let state: T[] = initial;
  let loaded = false;

  function read(): T[] {
    const storage = getStorage();
    if (!storage) return initial;
    try {
      const raw = storage.getItem(key);
      if (raw === null) return initial;
      const parsed: unknown = JSON.parse(raw);
      return isRecordList(parsed) ? (parsed as T[]) : initial;
    } catch {
      return initial;
    }
  }

  function ensureLoaded() {
    if (loaded) return;
    loaded = true;
    state = read();
  }

  function emit() {
    listeners.forEach(listener => listener());
  }

  function onStorage(event: StorageEvent) {
    // Another tab changed (or cleared) this list.
    if (event.key !== null && event.key !== key) return;
    state = read();
    emit();
  }

  const store: PersistentStore<T> = {
    key,
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1 && typeof window !== 'undefined') {
        window.addEventListener('storage', onStorage);
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== 'undefined') {
          window.removeEventListener('storage', onStorage);
        }
      };
    },
    getSnapshot() {
      ensureLoaded();
      return state;
    },
    getServerSnapshot() {
      return initial;
    },
    set(updater) {
      ensureLoaded();
      state = updater(state);
      try {
        getStorage()?.setItem(key, JSON.stringify(state));
      } catch {
        // Keep the in-memory value.
      }
      emit();
    },
    reset() {
      loaded = true;
      state = initial;
      try {
        getStorage()?.removeItem(key);
      } catch {
        // Nothing to clean up.
      }
      emit();
    },
  };

  return store;
}
