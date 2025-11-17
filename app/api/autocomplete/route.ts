import { NextRequest, NextResponse } from 'next/server'
import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 })
    }

    // Use yt-dlp to search for the first result
    const args = [
      'ytsearch1:' + query,
      '--dump-single-json',
      '--no-warnings',
      '--no-call-home',
      '--skip-download',
      '--no-playlist',
    ]

    const { stdout } = await execFileAsync('yt-dlp', args, { maxBuffer: 50 * 1024 * 1024 })
    const data = JSON.parse(stdout)

    if (data.entries && data.entries.length > 0) {
      const video = data.entries[0]
      return NextResponse.json({
        id: video.id,
        title: video.title,
        artist: video.uploader || video.channel || 'Unknown',
        duration: formatDuration(video.duration || 0),
        durationSeconds: video.duration || 0,
        thumbnail: video.thumbnail || video.thumbnails?.[0]?.url || '',
        url: video.webpage_url || `https://www.youtube.com/watch?v=${video.id}`,
      })
    }

    return NextResponse.json({ error: 'No results found' }, { status: 404 })
  } catch (error) {
    console.error('Autocomplete error:', error)
    return NextResponse.json({ error: 'Autocomplete failed' }, { status: 500 })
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
