import { clientStreamCache, clientSearchCache } from './cache'
import { Track } from '@/types'

// Client-side API wrapper with per-user caching
export const clientApi = {
  async search(query: string): Promise<Track[]> {
    const cacheKey = `search:${query}`
    
    // Check client-side cache first
    const cached = clientSearchCache.get(cacheKey)
    if (cached) {
      return cached
    }

    // Fetch from server
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
    const data = await response.json()
    const videos = data.videos || []

    // Store in client-side cache
    clientSearchCache.set(cacheKey, videos)

    return videos
  },

  async getStreamUrl(videoId: string): Promise<any> {
    const cacheKey = `stream:${videoId}`
    
    // Check client-side cache first
    const cached = clientStreamCache.get(cacheKey)
    if (cached) {
      return cached
    }

    // Fetch from server
    const response = await fetch(`/api/stream?id=${videoId}`)
    const data = await response.json()

    // Store in client-side cache
    clientStreamCache.set(cacheKey, data)

    return data
  },

  clearCache(): void {
    clientSearchCache.clear()
    clientStreamCache.clear()
  }
}
