import { NextRequest, NextResponse } from 'next/server'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { streamCache } from '@/lib/cache'

const execFileAsync = promisify(execFile)

export async function GET(request: NextRequest) {
  try {
    const videoId = request.nextUrl.searchParams.get('id')

    if (!videoId) {
      return NextResponse.json({ error: 'Video ID is required' }, { status: 400 })
    }

    // Check cache first
    const cached = streamCache.get(videoId)
    if (cached) {
      return NextResponse.json(cached)
    }

    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`

    // Optimized yt-dlp args for faster response
    const args = [
      '--dump-single-json',
      '--no-warnings',
      '--no-call-home',
      '--no-check-certificate',
      '--skip-download',
      '--format', 'bestaudio[ext=m4a]/bestaudio/best',
      '--no-playlist',
      videoUrl,
    ]

    const { stdout } = await execFileAsync('yt-dlp', args, { 
      maxBuffer: 50 * 1024 * 1024,
      timeout: 10000
    })
    const info = JSON.parse(String(stdout))

    // Get the best audio format
    const formats: any[] = info.formats || []
    const audioFormat =
      formats.find((f: any) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none') && f.ext === 'm4a') ||
      formats.find((f: any) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none')) ||
      info

    if (!audioFormat?.url) {
      return NextResponse.json({ error: 'No audio format found' }, { status: 404 })
    }

    const result = {
      url: audioFormat.url,
      title: info.title,
      artist: info.uploader || info.channel || 'Unknown Artist',
      duration: info.duration,
      thumbnail: info.thumbnail,
    }

    // Cache the result
    streamCache.set(videoId, result)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Stream error:', error)
    return NextResponse.json({ error: 'Failed to get stream URL' }, { status: 500 })
  }
}
