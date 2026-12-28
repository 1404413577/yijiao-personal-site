import type { Note, Profile, Project, Settings } from '@/types'

const DB_NAME = 'yijiao-personal-site'
const DB_VERSION = 1

export type StoreName = 'profile' | 'projects' | 'notes' | 'settings'

let dbPromise: Promise<IDBDatabase> | null = null

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null
  } catch {
    return false
  }
}

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('当前浏览器不支持 IndexedDB'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('profile')) db.createObjectStore('profile')
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings')
      if (!db.objectStoreNames.contains('projects')) {
        const store = db.createObjectStore('projects', { keyPath: 'id' })
        store.createIndex('order', 'order', { unique: false })
      }
      if (!db.objectStoreNames.contains('notes')) {
        const store = db.createObjectStore('notes', { keyPath: 'id' })
        store.createIndex('date', 'date', { unique: false })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        dbPromise = null
      }
      resolve(db)
    }
    request.onerror = () => reject(request.error ?? new Error('无法打开 IndexedDB'))
    request.onblocked = () => reject(new Error('IndexedDB 被其他标签页占用，请关闭后重试'))
  })
  return dbPromise
}

function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB 请求失败'))
  })
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB 事务失败'))
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB 事务被中止'))
  })
}

export async function dbGet<T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> {
  const db = await openDb()
  const tx = db.transaction(store, 'readonly')
  return requestToPromise(tx.objectStore(store).get(key)) as Promise<T | undefined>
}

export async function dbGetAll<T>(store: StoreName): Promise<T[]> {
  const db = await openDb()
  const tx = db.transaction(store, 'readonly')
  return requestToPromise(tx.objectStore(store).getAll()) as Promise<T[]>
}

export async function dbPut<T>(store: StoreName, value: T, key?: IDBValidKey): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(store, 'readwrite')
  const objectStore = tx.objectStore(store)
  const plain = toPlain(value)
  if (key !== undefined) objectStore.put(plain, key)
  else objectStore.put(plain)
  await transactionDone(tx)
}

export async function dbDelete(store: StoreName, key: IDBValidKey): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(store, 'readwrite')
  tx.objectStore(store).delete(key)
  await transactionDone(tx)
}

export async function dbReplaceAll(data: { profile: Profile; projects: Project[]; notes: Note[] }): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(['profile', 'projects', 'notes'], 'readwrite')
  const profileStore = tx.objectStore('profile')
  const projectStore = tx.objectStore('projects')
  const noteStore = tx.objectStore('notes')
  const plain = toPlain(data)
  profileStore.clear()
  projectStore.clear()
  noteStore.clear()
  profileStore.put(plain.profile, 'profile')
  plain.projects.forEach((project) => projectStore.put(project))
  plain.notes.forEach((note) => noteStore.put(note))
  await transactionDone(tx)
}

export async function dbGetSettings(): Promise<Settings | undefined> {
  return dbGet<Settings>('settings', 'settings')
}
