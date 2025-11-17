export interface Track {
  id: string
  title: string
  artist: string
  duration: string
  durationSeconds: number
  thumbnail: string
  url: string
  streamUrl?: string
}

export interface Playlist {
  id: string
  name: string
  emoji?: string
  tracks: Track[]
  thumbnail?: string
  createdAt: number
}
