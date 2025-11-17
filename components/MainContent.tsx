'use client'

import React, { useState, useEffect } from 'react'
import { FiSearch, FiPlay, FiHeart, FiMoreVertical } from 'react-icons/fi'
import { Track } from '@/types'
import { usePlayerStore } from '@/store/playerStore'
import { clientApi } from '@/lib/clientApi'

const GENRE_SEARCHES = [
  'Pop Music',
  'Rock Music',
  'Hip Hop Music',
  'Electronic Music',
  'Jazz Music',
  'Classical Music',
  'Country Music',
  'R&B Music',
]

interface MainContentProps {
  activeView: string
  setActiveView: (view: string) => void
}

export default function MainContent({ activeView, setActiveView }: MainContentProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Track[]>([])
  const [loading, setLoading] = useState(false)
  const [showAddToPlaylist, setShowAddToPlaylist] = useState<string | null>(null)
  
  const {
    setCurrentTrack,
    setQueue,
    setIsPlaying,
    favorites,
    addToFavorites,
    removeFromFavorites,
    recentlyPlayed,
    playlists,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
  } = usePlayerStore()

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    
    try {
      const videos = await clientApi.search(searchQuery)
      setSearchResults(videos)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePlayTrack = async (track: Track, index: number, trackList: Track[]) => {
    try {
      const data = await clientApi.getStreamUrl(track.id)
      
      const trackWithStream = { ...track, streamUrl: data.url }
      setCurrentTrack(trackWithStream)
      setIsPlaying(true)
      setQueue(trackList.map((t, i) => i === index ? trackWithStream : t))
    } catch (error) {
      console.error('Failed to play track:', error)
    }
  }

  const isFavorite = (trackId: string) => favorites.some(t => t.id === trackId)

  const toggleFavorite = (track: Track, e: React.MouseEvent) => {
    e.stopPropagation()
    isFavorite(track.id) ? removeFromFavorites(track.id) : addToFavorites(track)
  }

  const handleAddToPlaylist = (track: Track, playlistId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    addTrackToPlaylist(playlistId, track)
    setShowAddToPlaylist(null)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) handleSearch()
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Get current playlist if viewing one
  const currentPlaylist = playlists.find(p => activeView === `playlist-${p.id}`)

  return (
    <div className="flex-1 bg-gradient-to-b from-spotify-gray to-spotify-black overflow-y-auto">
      <div className="p-6">
        {/* HOME VIEW */}
        {activeView === 'home' && (
          <>
            {recentlyPlayed.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">Recently Played</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {recentlyPlayed.slice(0, 6).map((track) => (
                    <TrackCard key={track.id} track={track} onClick={() => handlePlayTrack(track, 0, recentlyPlayed)} />
                  ))}
                </div>
              </div>
            )}
            {GENRE_SEARCHES.map((genre) => (
              <GenreSection key={genre} genre={genre} onPlayTrack={handlePlayTrack} />
            ))}
          </>
        )}

        {/* SEARCH VIEW - Shows Recently Played */}
        {activeView === 'search' && (
          <>
            <div className="mb-6">
              <div className="relative max-w-md">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                <input
                  type="text"
                  placeholder="What do you want to listen to?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-12 pr-4 py-3 rounded-full bg-white text-black placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-spotify-green"
                />
              </div>
            </div>

            {loading && (
              <div className="text-center text-white py-12">
                <div className="relative inline-block">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-spotify-green/20 to-spotify-green/5 backdrop-blur-md animate-pulse"></div>
                  <div className="absolute inset-0 animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-spotify-green"></div>
                </div>
                <p className="mt-4 text-spotify-lightgray">Searching for music...</p>
              </div>
            )}

            {searchResults.length > 0 ? (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Search Results</h2>
                <div className="space-y-2">
                  {searchResults.map((track, index) => (
                    <TrackRow key={track.id} track={track} onPlay={() => handlePlayTrack(track, index, searchResults)} toggleFavorite={toggleFavorite} isFavorite={isFavorite} showAddToPlaylist={showAddToPlaylist} setShowAddToPlaylist={setShowAddToPlaylist} playlists={playlists} handleAddToPlaylist={handleAddToPlaylist} />
                  ))}
                </div>
              </div>
            ) : !loading && recentlyPlayed.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Recently Played</h2>
                <div className="space-y-2">
                  {recentlyPlayed.map((track, index) => (
                    <TrackRow key={track.id} track={track} onPlay={() => handlePlayTrack(track, index, recentlyPlayed)} toggleFavorite={toggleFavorite} isFavorite={isFavorite} showAddToPlaylist={showAddToPlaylist} setShowAddToPlaylist={setShowAddToPlaylist} playlists={playlists} handleAddToPlaylist={handleAddToPlaylist} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* LIBRARY VIEW */}
        {activeView === 'library' && (
          <>
            {favorites.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">Liked Songs</h2>
                <div className="space-y-2">
                  {favorites.slice(0, 5).map((track, index) => (
                    <TrackRow key={track.id} track={track} onPlay={() => handlePlayTrack(track, index, favorites)} toggleFavorite={toggleFavorite} isFavorite={isFavorite} showAddToPlaylist={showAddToPlaylist} setShowAddToPlaylist={setShowAddToPlaylist} playlists={playlists} handleAddToPlaylist={handleAddToPlaylist} />
                  ))}
                </div>
                {favorites.length > 5 && (
                  <button
                    onClick={() => setActiveView('liked')}
                    className="mt-4 text-spotify-lightgray hover:text-white text-sm transition"
                  >
                    Show all {favorites.length} songs
                  </button>
                )}
              </div>
            )}
            
            <h2 className="text-2xl font-bold text-white mb-4">Playlists</h2>
            {playlists.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {playlists.map((playlist) => (
                  <div
                    key={playlist.id}
                    onClick={() => setActiveView(`playlist-${playlist.id}`)}
                    className="bg-spotify-gray/30 p-4 rounded-md hover:bg-spotify-gray/50 transition cursor-pointer group"
                  >
                    <div className="w-full aspect-square bg-gradient-to-br from-gray-700 to-gray-900 rounded-md mb-4 flex items-center justify-center text-6xl">
                      {playlist.emoji || '🎵'}
                    </div>
                    <h3 className="text-white font-semibold text-sm mb-1 truncate">{playlist.name}</h3>
                    <p className="text-spotify-lightgray text-xs">{playlist.tracks.length} songs</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-spotify-lightgray">No playlists yet. Create one from the sidebar!</p>
            )}
          </>
        )}

        {/* LIKED SONGS VIEW */}
        {activeView === 'liked' && (
          <div>
            <h2 className="text-3xl font-bold text-white mb-6">Liked Songs</h2>
            {favorites.length > 0 ? (
              <div className="space-y-2">
                {favorites.map((track, index) => (
                  <TrackRow key={track.id} track={track} onPlay={() => handlePlayTrack(track, index, favorites)} toggleFavorite={toggleFavorite} isFavorite={isFavorite} showAddToPlaylist={showAddToPlaylist} setShowAddToPlaylist={setShowAddToPlaylist} playlists={playlists} handleAddToPlaylist={handleAddToPlaylist} />
                ))}
              </div>
            ) : (
              <p className="text-spotify-lightgray">No liked songs yet. Start adding some!</p>
            )}
          </div>
        )}

        {/* PLAYLIST VIEW */}
        {currentPlaylist && (
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-700 to-gray-900 rounded-md flex items-center justify-center text-4xl">
                {currentPlaylist.emoji || '🎵'}
              </div>
              <h2 className="text-3xl font-bold text-white">{currentPlaylist.name}</h2>
            </div>
            {currentPlaylist.tracks.length > 0 ? (
              <div className="space-y-2">
                {currentPlaylist.tracks.map((track, index) => (
                  <TrackRow 
                    key={track.id} 
                    track={track} 
                    onPlay={() => handlePlayTrack(track, index, currentPlaylist.tracks)} 
                    toggleFavorite={toggleFavorite} 
                    isFavorite={isFavorite} 
                    showAddToPlaylist={showAddToPlaylist} 
                    setShowAddToPlaylist={setShowAddToPlaylist} 
                    playlists={playlists} 
                    handleAddToPlaylist={handleAddToPlaylist}
                    playlistId={currentPlaylist.id}
                    onRemove={(trackId: string) => removeTrackFromPlaylist(currentPlaylist.id, trackId)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-spotify-lightgray">No tracks in this playlist yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TrackCard({ track, onClick }: { track: Track; onClick: () => void }) {
  return (
    <div className="bg-spotify-gray/30 p-4 rounded-md hover:bg-spotify-gray/50 transition cursor-pointer group" onClick={onClick}>
      <div className="relative mb-4">
        <img src={track.thumbnail} alt={track.title} className="w-full aspect-square object-cover rounded-md" />
        <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition transform translate-y-2 group-hover:translate-y-0 shadow-lg">
          <FiPlay className="text-black text-xl ml-1" />
        </button>
      </div>
      <h3 className="text-white font-semibold text-sm mb-1 truncate">{track.title}</h3>
      <p className="text-spotify-lightgray text-xs truncate">{track.artist}</p>
    </div>
  )
}

function TrackRow({ track, onPlay, toggleFavorite, isFavorite, showAddToPlaylist, setShowAddToPlaylist, playlists, handleAddToPlaylist, playlistId, onRemove }: any) {
  return (
    <div className="flex items-center space-x-4 p-3 rounded-md hover:bg-spotify-gray/30 transition group">
      <div className="relative flex-shrink-0 cursor-pointer" onClick={onPlay}>
        <img src={track.thumbnail} alt={track.title} className="w-16 h-16 rounded-md object-cover" />
        <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
          <FiPlay className="text-white text-2xl ml-1" />
        </div>
      </div>
      <div className="flex-1 min-w-0 cursor-pointer" onClick={onPlay}>
        <h3 className="text-white font-medium truncate">{track.title}</h3>
        <p className="text-spotify-lightgray text-sm truncate">{track.artist}</p>
      </div>
      <div className="text-spotify-lightgray text-sm flex-shrink-0">{track.duration}</div>
      <button onClick={(e) => toggleFavorite(track, e)} className={`p-2 rounded-full transition ${isFavorite(track.id) ? 'text-spotify-green' : 'text-spotify-lightgray hover:text-white'}`}>
        <FiHeart className={`text-xl ${isFavorite(track.id) ? 'fill-current' : ''}`} />
      </button>
      {playlistId && onRemove && (
        <button onClick={(e) => { e.stopPropagation(); onRemove(track.id) }} className="p-2 text-spotify-lightgray hover:text-red-500 transition opacity-0 group-hover:opacity-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
      <div className="relative">
        <button onClick={(e) => { e.stopPropagation(); setShowAddToPlaylist(showAddToPlaylist === track.id ? null : track.id) }} className="p-2 text-spotify-lightgray hover:text-white transition opacity-0 group-hover:opacity-100">
          <FiMoreVertical className="text-xl" />
        </button>
        {showAddToPlaylist === track.id && (
          <div className="absolute right-0 top-full mt-2 bg-spotify-gray rounded-md shadow-lg py-2 z-10 w-56">
            <div className="px-4 py-2 text-white text-sm font-semibold border-b border-gray-700">Add to playlist</div>
            {playlists.length > 0 ? playlists.map((playlist: any) => {
              const trackExists = playlist.tracks.some((t: any) => t.id === track.id)
              return (
                <button 
                  key={playlist.id} 
                  onClick={(e) => handleAddToPlaylist(track, playlist.id, e)} 
                  className={`w-full px-4 py-2 text-left flex items-center justify-between transition text-sm ${
                    trackExists ? 'text-spotify-lightgray cursor-not-allowed' : 'text-white hover:bg-spotify-gray/50'
                  }`}
                  disabled={trackExists}
                >
                  <span className="flex items-center gap-2">
                    <span>{playlist.emoji || '🎵'}</span>
                    <span>{playlist.name}</span>
                  </span>
                  {trackExists && <span className="text-xs">✓ Added</span>}
                </button>
              )
            }) : <div className="px-4 py-2 text-spotify-lightgray text-sm">No playlists yet</div>}
          </div>
        )}
      </div>
    </div>
  )
}

function GenreSection({ genre, onPlayTrack }: any) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGenre = async () => {
      try {
        const videos = await clientApi.search(genre)
        setTracks(videos.slice(0, 6))
      } catch (error) {
        console.error('Failed to fetch genre:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchGenre()
  }, [genre])

  if (loading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">{genre}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-spotify-gray/20 backdrop-blur-sm p-4 rounded-md animate-pulse">
              <div className="w-full aspect-square bg-gradient-to-br from-gray-700/50 to-gray-900/50 rounded-md mb-4 backdrop-blur-md"></div>
              <div className="h-4 bg-gray-700/50 rounded mb-2 backdrop-blur-sm"></div>
              <div className="h-3 bg-gray-800/50 rounded w-3/4 backdrop-blur-sm"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (tracks.length === 0) return null

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-white mb-4">{genre}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {tracks.map((track, index) => (
          <TrackCard key={track.id} track={track} onClick={() => onPlayTrack(track, index, tracks)} />
        ))}
      </div>
    </div>
  )
}
