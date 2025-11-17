import { NextRequest, NextResponse } from 'next/server'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { searchCache } from '@/lib/cache'

const execFileAsync = promisify(execFile)

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 })
    }

    // Check cache first
    const cacheKey = `search:${query}`
    const cached = searchCache.get(cacheKey)
    if (cached) {
      return NextResponse.json(cached)
    }

    // Use yt-dlp to search YouTube - reduced to 15 results for speed
    const args = [
      'ytsearch15:' + query,
      '--dump-single-json',
      '--no-warnings',
      '--no-call-home',
      '--skip-download',
      '--flat-playlist',
      '--no-playlist',
    ]

    const { stdout } = await execFileAsync('yt-dlp', args, { 
      maxBuffer: 50 * 1024 * 1024,
      timeout: 15000
    })
    const data = JSON.parse(stdout)

    const videos = (data.entries || []).map((video: any) => ({
      id: video.id,
      title: video.title,
      artist: video.uploader || video.channel || 'Unknown',
      duration: formatDuration(video.duration || 0),
      durationSeconds: video.duration || 0,
      thumbnail: video.thumbnail || video.thumbnails?.[0]?.url || '',
      url: video.webpage_url || `https://www.youtube.com/watch?v=${video.id}`,
    }))

    const result = { videos }

    // Cache the search results
    searchCache.set(cacheKey, result)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}
