'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import MainContent from '@/components/MainContent'
import Player from '@/components/Player'

export default function Home() {
  const [activeView, setActiveView] = useState('home')

  return (
    <div className="h-screen flex flex-col bg-black">
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        <MainContent activeView={activeView} setActiveView={setActiveView} />
      </div>
      <Player />
    </div>
  )
}
