'use client'

import React, { useEffect, useRef, useState } from 'react'
import { FiPlay, FiPause, FiSkipBack, FiSkipForward, FiShuffle, FiRepeat, FiVolume2, FiHeart } from 'react-icons/fi'
import { usePlayerStore } from '@/store/playerStore'
import { clientApi } from '@/lib/clientApi'

export default function Player() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLoadingStream, setIsLoadingStream] = useState(false)

  const {
    currentTrack,
    isPlaying,
    volume,
    shuffle,
    repeat,
    queue,
    currentIndex,
    setIsPlaying,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    setCurrentTrack,
    setCurrentIndex,
    favorites,
    addToFavorites,
    removeFromFavorites,
  } = usePlayerStore()

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  // Fetch stream URL when current track changes but doesn't have streamUrl
  useEffect(() => {
    const fetchStreamUrl = async () => {
      if (currentTrack && !currentTrack.streamUrl && !isLoadingStream) {
        setIsLoadingStream(true)
        try {
          const data = await clientApi.getStreamUrl(currentTrack.id)
          const trackWithStream = { ...currentTrack, streamUrl: data.url }
          setCurrentTrack(trackWithStream)
          
          // Update queue with stream URL
          const updatedQueue = queue.map((t, i) => 
            i === currentIndex ? trackWithStream : t
          )
          usePlayerStore.setState({ queue: updatedQueue })
        } catch (error) {
          console.error('Failed to get stream URL:', error)
          setIsPlaying(false)
        } finally {
          setIsLoadingStream(false)
        }
      }
    }
    fetchStreamUrl()
  }, [currentTrack?.id, currentTrack?.streamUrl])

  useEffect(() => {
    if (audioRef.current && currentTrack?.streamUrl) {
      audioRef.current.src = currentTrack.streamUrl
      if (isPlaying) {
        const playPromise = audioRef.current.play()
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error('Playback failed:', error)
            setIsPlaying(false)
          })
        }
      }
    }
  }, [currentTrack?.streamUrl])

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play()
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error('Playback failed:', error)
            setIsPlaying(false)
          })
        }
      } else {
        audioRef.current.pause()
      }
    }
  }, [isPlaying])

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value)
    setCurrentTime(time)
    if (audioRef.current) {
      audioRef.current.currentTime = time
    }
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bounds = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - bounds.left) / bounds.width
    const time = percent * (duration || 0)
    setCurrentTime(time)
    if (audioRef.current) {
      audioRef.current.currentTime = time
    }
  }

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bounds = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - bounds.left) / bounds.width
    setVolume(Math.max(0, Math.min(1, percent)))
  }

  const handleNextTrack = () => {
    if (queue.length === 0) return

    if (repeat === 'one') {
      return
    }

    let nextIndex = currentIndex + 1

    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length)
    }

    if (nextIndex >= queue.length) {
      nextIndex = repeat === 'all' ? 0 : currentIndex
    }

    if (nextIndex !== currentIndex) {
      setCurrentIndex(nextIndex)
      setCurrentTrack(queue[nextIndex])
      setIsPlaying(true)
    }
  }

  const handlePreviousTrack = () => {
    if (queue.length === 0) return

    const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1
    setCurrentIndex(prevIndex)
    setCurrentTrack(queue[prevIndex])
    setIsPlaying(true)
  }

  const handleEnded = () => {
    if (repeat === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        const playPromise = audioRef.current.play()
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error('Playback failed:', error)
            setIsPlaying(false)
          })
        }
      }
    } else {
      handleNextTrack()
    }
  }

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const isFavorite = currentTrack ? favorites.some(t => t.id === currentTrack.id) : false

  const toggleFavorite = () => {
    if (currentTrack) {
      if (isFavorite) {
        removeFromFavorites(currentTrack.id)
      } else {
        addToFavorites(currentTrack)
      }
    }
  }

  if (!currentTrack) {
    return null
  }

  return (
    <div className="h-24 bg-spotify-darkgray border-t border-gray-900 px-4 flex items-center justify-between">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      {/* Current Track Info */}
      <div className="flex items-center space-x-4 w-1/4">
        {currentTrack.thumbnail && (
          <img
            src={currentTrack.thumbnail}
            alt={currentTrack.title}
            className="w-14 h-14 rounded-md object-cover"
          />
        )}
        <div className="min-w-0">
          <h4 className="text-white text-sm font-medium truncate">{currentTrack.title}</h4>
          <p className="text-spotify-lightgray text-xs truncate">{currentTrack.artist}</p>
        </div>
        <button
          onClick={toggleFavorite}
          className={`p-2 transition ${isFavorite ? 'text-spotify-green' : 'text-spotify-lightgray hover:text-white'}`}
        >
          <FiHeart className={`text-lg ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Player Controls */}
      <div className="flex flex-col items-center w-2/4">
        <div className="flex items-center space-x-4 mb-2">
          <button
            onClick={toggleShuffle}
            className={`p-2 rounded-full transition ${shuffle ? 'text-spotify-green' : 'text-spotify-lightgray hover:text-white'}`}
          >
            <FiShuffle className="text-lg" />
          </button>
          <button
            onClick={handlePreviousTrack}
            className="p-2 text-spotify-lightgray hover:text-white transition"
          >
            <FiSkipBack className="text-xl" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:scale-105 transition"
          >
            {isPlaying ? (
              <FiPause className="text-black text-xl" />
            ) : (
              <FiPlay className="text-black text-xl ml-1" />
            )}
          </button>
          <button
            onClick={handleNextTrack}
            className="p-2 text-spotify-lightgray hover:text-white transition"
          >
            <FiSkipForward className="text-xl" />
          </button>
          <button
            onClick={toggleRepeat}
            className={`p-2 rounded-full transition ${repeat !== 'off' ? 'text-spotify-green' : 'text-spotify-lightgray hover:text-white'}`}
          >
            <FiRepeat className="text-lg" />
            {repeat === 'one' && (
              <span className="absolute text-xs font-bold">1</span>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-2 w-full max-w-2xl">
          <span className="text-xs text-spotify-lightgray w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <div className="flex-1 relative group">
            <div className="progress-bar" onClick={handleProgressClick}>
              <div 
                className="progress-bar-fill" 
                style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
              />
            </div>
          </div>
          <span className="text-xs text-spotify-lightgray w-10">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume Control */}
      <div className="flex items-center space-x-2 w-1/4 justify-end">
        <FiVolume2 className="text-spotify-lightgray" />
        <div className="w-24 relative group">
          <div 
            className="progress-bar" 
            onClick={handleVolumeClick}
          >
            <div 
              className="progress-bar-fill" 
              style={{ width: `${volume * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
