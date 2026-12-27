import { useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface PreferenceStoreOptions<T> {
  /** AsyncStorage key. Version it, so a change of shape can migrate. */
  key: string;
  defaultValue: T;
  /** The stored value, or the default when it is missing or unusable. */
  parse: (raw: string | null) => T;
  /** Name used in warnings, e.g. "playback speed". */
  label: string;
}

/**
 * A single app-wide preference kept on the device: read once, held in
 * memory, written in the background on every change, and shared by every
 * component through `use()`.
 */
export function createPreferenceStore<T>({
  key,
  defaultValue,
  parse,
  label,
}: PreferenceStoreOptions<T>) {
  let value = defaultValue;
  /** True once the user has changed the value in this session. */
  let changed = false;
  let loadPromise: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  function set(next: T) {
    if (Object.is(next, value)) return;
    value = next;
    listeners.forEach((listener) => listener());
  }

  /** Reads the stored value once; later calls reuse the same read. */
  function load(): Promise<void> {
    if (!loadPromise) {
      loadPromise = AsyncStorage.getItem(key)
        .then(parse)
        .catch((err) => {
          console.warn(`Could not read saved ${label}:`, err);
          return defaultValue;
        })
        .then((stored) => {
          // A value picked while the read was in flight is newer than disk.
          if (!changed) set(stored);
        });
    }
    return loadPromise;
  }

  function get(): T {
    return value;
  }

  /** Updates memory immediately and writes to the device in the background. */
  function save(next: T): void {
    changed = true;
    set(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch((err) =>
      console.warn(`Could not save ${label}:`, err),
    );
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  /** The current value; re-renders when it changes. */
  function use(): T {
    useEffect(() => {
      load();
    }, []);
    return useSyncExternalStore(subscribe, get, get);
  }

  /** Test-only: forget everything held in memory. */
  function resetForTests() {
    value = defaultValue;
    changed = false;
    loadPromise = null;
    listeners.clear();
  }

  return { load, get, save, use, resetForTests };
}
