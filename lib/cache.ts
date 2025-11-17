interface CacheEntry<T> {
  data: T
  timestamp: number
}

class SimpleCache<T> {
  private cache = new Map<string, CacheEntry<T>>()
  private ttl: number

  constructor(ttlMinutes: number = 30) {
    this.ttl = ttlMinutes * 60 * 1000
  }

  set(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
  }

  get(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null

    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  has(key: string): boolean {
    return this.get(key) !== null
  }

  clear(): void {
    this.cache.clear()
  }
}

// Server-side cache - shared across all users (only for public data like search results)
export const streamCache = new SimpleCache<any>(30)
export const searchCache = new SimpleCache<any>(15)

// Client-side cache utilities - stores per-user in localStorage
export class ClientCache {
  private storageKey: string
  private ttl: number

  constructor(name: string, ttlMinutes: number = 30) {
    this.storageKey = `cache-${name}`
    this.ttl = ttlMinutes * 60 * 1000
  }

  set(key: string, data: any): void {
    if (typeof window === 'undefined') return
    
    try {
      const cache = this.getAll()
      cache[key] = {
        data,
        timestamp: Date.now(),
      }
      localStorage.setItem(this.storageKey, JSON.stringify(cache))
    } catch (error) {
      console.error('Cache set error:', error)
    }
  }

  get(key: string): any | null {
    if (typeof window === 'undefined') return null
    
    try {
      const cache = this.getAll()
      const entry = cache[key]
      
      if (!entry) return null

      if (Date.now() - entry.timestamp > this.ttl) {
        this.remove(key)
        return null
      }

      return entry.data
    } catch (error) {
      console.error('Cache get error:', error)
      return null
    }
  }

  remove(key: string): void {
    if (typeof window === 'undefined') return
    
    try {
      const cache = this.getAll()
      delete cache[key]
      localStorage.setItem(this.storageKey, JSON.stringify(cache))
    } catch (error) {
      console.error('Cache remove error:', error)
    }
  }

  clear(): void {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.removeItem(this.storageKey)
    } catch (error) {
      console.error('Cache clear error:', error)
    }
  }

  private getAll(): Record<string, CacheEntry<any>> {
    try {
      const stored = localStorage.getItem(this.storageKey)
      return stored ? JSON.parse(stored) : {}
    } catch (error) {
      return {}
    }
  }
}

// Create client-side cache instances
export const clientStreamCache = new ClientCache('stream', 30)
export const clientSearchCache = new ClientCache('search', 15)
