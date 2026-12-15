const IDB_NAME = 'amc_campus_nav_db_v1';
const IDB_STORE = 'campus_state';
const IDB_KEY = 'primary';

export const SYNC_CHANNEL_NAME = 'amc_campus_nav_sync_v1';

export interface StoredStateEnvelope<T> {
  updatedAt: number;
  state: T;
}

function openCampusIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readStateFromIndexedDb<T>(): Promise<StoredStateEnvelope<T> | null> {
  const db = await openCampusIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const result = req.result as StoredStateEnvelope<T> | undefined;
        resolve(result && result.state ? result : null);
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function writeStateToIndexedDb<T>(
  envelope: StoredStateEnvelope<T>
): Promise<void> {
  const db = await openCampusIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(envelope, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function fetchServerCampusState<T>(): Promise<{
  available: boolean;
  exists: boolean;
  updatedAt: number;
  state: T | null;
}> {
  try {
    const response = await fetch('/api/campus-state', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return { available: false, exists: false, updatedAt: 0, state: null };
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { available: false, exists: false, updatedAt: 0, state: null };
    }
    const data = (await response.json()) as {
      exists?: boolean;
      updatedAt?: number;
      state?: T | null;
    };
    return {
      available: true,
      exists: Boolean(data.exists && data.state),
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
      state: data.state ?? null,
    };
  } catch {
    return { available: false, exists: false, updatedAt: 0, state: null };
  }
}

export async function saveServerCampusState<T>(
  state: T,
  updatedAt: number
): Promise<{ ok: boolean; updatedAt?: number }> {
  try {
    const response = await fetch('/api/campus-state', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'campus-nav',
      },
      body: JSON.stringify({ updatedAt, state }),
    });
    if (!response.ok) return { ok: false };
    const data = (await response.json()) as { ok?: boolean; updatedAt?: number };
    return { ok: Boolean(data.ok), updatedAt: data.updatedAt };
  } catch {
    return { ok: false };
  }
}
