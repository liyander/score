import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Track, Playlist } from '@/types'

interface PlayerState {
  currentTrack: Track | null
  queue: Track[]
  currentIndex: number
  isPlaying: boolean
  volume: number
  shuffle: boolean
  repeat: 'off' | 'all' | 'one'
  playlists: Playlist[]
  favorites: Track[]
  recentlyPlayed: Track[]
  recentSearches: string[]
  
  // Actions
  setCurrentTrack: (track: Track) => void
  setQueue: (tracks: Track[]) => void
  setCurrentIndex: (index: number) => void
  setIsPlaying: (playing: boolean) => void
  setVolume: (volume: number) => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  nextTrack: () => void
  previousTrack: () => void
  addToQueue: (track: Track) => void
  removeFromQueue: (index: number) => void
  addToFavorites: (track: Track) => void
  removeFromFavorites: (trackId: string) => void
  addToRecentlyPlayed: (track: Track) => void
  createPlaylist: (name: string) => void
  deletePlaylist: (playlistId: string) => void
  addTrackToPlaylist: (playlistId: string, track: Track) => void
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void
  addRecentSearch: (query: string) => void
  clearRecentSearches: () => void
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentTrack: null,
      queue: [],
      currentIndex: 0,
      isPlaying: false,
      volume: 0.7,
      shuffle: false,
      repeat: 'off',
      playlists: [],
      favorites: [],
      recentlyPlayed: [],
      recentSearches: [],

      setCurrentTrack: (track) => {
        set({ currentTrack: track })
        get().addToRecentlyPlayed(track)
      },

      setQueue: (tracks) => set({ queue: tracks, currentIndex: 0 }),

      setCurrentIndex: (index) => set({ currentIndex: index }),

      setIsPlaying: (playing) => set({ isPlaying: playing }),

      setVolume: (volume) => set({ volume }),

      toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

      toggleRepeat: () =>
        set((state) => ({
          repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off',
        })),

      nextTrack: () => {
        const { queue, currentIndex, repeat, shuffle } = get()
        if (queue.length === 0) return

        if (repeat === 'one') {
          set({ currentIndex })
          return
        }

        let nextIndex = currentIndex + 1

        if (shuffle) {
          nextIndex = Math.floor(Math.random() * queue.length)
        }

        if (nextIndex >= queue.length) {
          nextIndex = repeat === 'all' ? 0 : currentIndex
        }

        set({ currentIndex: nextIndex, currentTrack: queue[nextIndex] })
      },

      previousTrack: () => {
        const { queue, currentIndex } = get()
        if (queue.length === 0) return

        const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1
        set({ currentIndex: prevIndex, currentTrack: queue[prevIndex] })
      },

      addToQueue: (track) =>
        set((state) => ({ queue: [...state.queue, track] })),

      removeFromQueue: (index) =>
        set((state) => ({
          queue: state.queue.filter((_, i) => i !== index),
        })),

      addToFavorites: (track) =>
        set((state) => {
          const exists = state.favorites.some((t) => t.id === track.id)
          if (exists) return state
          return { favorites: [...state.favorites, track] }
        }),

      removeFromFavorites: (trackId) =>
        set((state) => ({
          favorites: state.favorites.filter((t) => t.id !== trackId),
        })),

      addToRecentlyPlayed: (track) =>
        set((state) => {
          const filtered = state.recentlyPlayed.filter((t) => t.id !== track.id)
          return { recentlyPlayed: [track, ...filtered].slice(0, 50) }
        }),

      createPlaylist: (name) => {
        const emojis = ['🎵', '🎶', '🎸', '🎹', '🎤', '🎧', '🎼', '🎺', '🎻', '🥁', '🎷', '🪕', '🪘', '🎙️', '📻', '💿', '📀', '🎚️', '🎛️', '🔊']
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
        set((state) => ({
          playlists: [
            ...state.playlists,
            {
              id: Date.now().toString(),
              name,
              emoji: randomEmoji,
              tracks: [],
              createdAt: Date.now(),
            },
          ],
        }))
      },

      deletePlaylist: (playlistId) =>
        set((state) => ({
          playlists: state.playlists.filter((p) => p.id !== playlistId),
        })),

      addTrackToPlaylist: (playlistId, track) =>
        set((state) => ({
          playlists: state.playlists.map((p) => {
            if (p.id === playlistId) {
              // Prevent duplicate tracks
              const exists = p.tracks.some((t) => t.id === track.id)
              if (exists) return p
              return { ...p, tracks: [...p.tracks, track] }
            }
            return p
          }),
        })),

      removeTrackFromPlaylist: (playlistId, trackId) =>
        set((state) => ({
          playlists: state.playlists.map((p) =>
            p.id === playlistId
              ? { ...p, tracks: p.tracks.filter((t) => t.id !== trackId) }
              : p
          ),
        })),

      addRecentSearch: (query) =>
        set((state) => {
          const filtered = state.recentSearches.filter((q) => q.toLowerCase() !== query.toLowerCase())
          return { recentSearches: [query, ...filtered].slice(0, 10) }
        }),

      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: 'player-storage',
    }
  )
)
