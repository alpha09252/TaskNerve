'use client'

import React from 'react'

export function RefreshButton() {
  const handleRefresh = () => {
    window.location.reload()
  }

  return (
    <button 
      onClick={handleRefresh}
      className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded hover:bg-slate-800"
    >
      Refresh Page
    </button>
  )
}