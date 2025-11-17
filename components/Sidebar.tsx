'use client'

import React, { useState } from 'react'
import { FiHome, FiSearch, FiMusic, FiHeart, FiPlus } from 'react-icons/fi'
import { usePlayerStore } from '@/store/playerStore'

interface SidebarProps {
  activeView: string
  setActiveView: (view: string) => void
}

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const { playlists, createPlaylist, favorites } = usePlayerStore()
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim())
      setNewPlaylistName('')
      setShowCreatePlaylist(false)
    }
  }

  return (
    <div className="w-64 bg-black flex flex-col h-full">
      {/* Logo */}
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white">
          <span className="text-spotify-green">Score</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="px-2 space-y-2">
        <button
          onClick={() => setActiveView('home')}
          className={`w-full flex items-center space-x-4 px-4 py-3 rounded-md transition ${
            activeView === 'home'
              ? 'text-white bg-spotify-gray'
              : 'text-spotify-lightgray hover:text-white hover:bg-spotify-gray'
          }`}
        >
          <FiHome className="text-xl" />
          <span className="font-semibold">Home</span>
        </button>
        <button
          onClick={() => setActiveView('search')}
          className={`w-full flex items-center space-x-4 px-4 py-3 rounded-md transition ${
            activeView === 'search'
              ? 'text-white bg-spotify-gray'
              : 'text-spotify-lightgray hover:text-white hover:bg-spotify-gray'
          }`}
        >
          <FiSearch className="text-xl" />
          <span className="font-semibold">Search</span>
        </button>
        <button
          onClick={() => setActiveView('library')}
          className={`w-full flex items-center space-x-4 px-4 py-3 rounded-md transition ${
            activeView === 'library'
              ? 'text-white bg-spotify-gray'
              : 'text-spotify-lightgray hover:text-white hover:bg-spotify-gray'
          }`}
        >
          <FiMusic className="text-xl" />
          <span className="font-semibold">Your Library</span>
        </button>
      </nav>

      {/* Separator */}
      <div className="my-4 border-t border-gray-800" />

      {/* Playlists Section */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="px-4 mb-4">
          <button
            onClick={() => setShowCreatePlaylist(true)}
            className="flex items-center space-x-2 text-spotify-lightgray hover:text-white transition"
          >
            <FiPlus className="text-xl" />
            <span className="font-semibold">Create Playlist</span>
          </button>
        </div>

        {showCreatePlaylist && (
          <div className="px-4 mb-4">
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreatePlaylist()}
              placeholder="Playlist name"
              className="w-full px-3 py-2 bg-spotify-gray rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-spotify-green"
              autoFocus
            />
            <div className="flex space-x-2 mt-2">
              <button
                onClick={handleCreatePlaylist}
                className="px-4 py-1 bg-spotify-green text-black rounded-full text-sm font-semibold hover:scale-105 transition"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowCreatePlaylist(false)
                  setNewPlaylistName('')
                }}
                className="px-4 py-1 bg-transparent border border-gray-500 text-white rounded-full text-sm hover:border-white transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="px-4 mb-3">
          <button
            onClick={() => setActiveView('liked')}
            className={`w-full flex items-center space-x-3 rounded-md p-2 transition ${
              activeView === 'liked'
                ? 'bg-spotify-gray'
                : 'hover:bg-spotify-gray/50'
            }`}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-700 to-blue-300 flex items-center justify-center rounded-sm flex-shrink-0">
              <FiHeart className="text-white" />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <span className="text-sm font-semibold text-white block truncate">Liked Songs</span>
              <span className="text-xs text-spotify-lightgray">{favorites.length} songs</span>
            </div>
          </button>
        </div>

        {playlists.map((playlist) => (
          <div key={playlist.id} className="px-4 py-2">
            <button
              onClick={() => setActiveView(`playlist-${playlist.id}`)}
              className={`w-full flex items-center space-x-3 rounded-md p-2 text-left transition ${
                activeView === `playlist-${playlist.id}`
                  ? 'bg-spotify-gray'
                  : 'hover:bg-spotify-gray/50'
              }`}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center rounded-sm flex-shrink-0 text-lg">
                {playlist.emoji || '🎵'}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`text-sm block truncate ${
                  activeView === `playlist-${playlist.id}`
                    ? 'text-white font-semibold'
                    : 'text-spotify-lightgray'
                }`}>
                  {playlist.name}
                </span>
                <span className="text-xs text-spotify-lightgray">{playlist.tracks.length} songs</span>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
