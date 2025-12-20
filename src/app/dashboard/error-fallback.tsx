'use client'

import React from 'react'
import { AlertTriangle } from 'lucide-react'

interface ErrorFallbackProps {
  title?: string
  message?: string
  showRefreshButton?: boolean
}

export function ErrorFallback({ 
  title = "Error", 
  message = "An unexpected error occurred. Please try again.", 
  showRefreshButton = true 
}: ErrorFallbackProps) {
  const handleRefresh = () => {
    window.location.reload()
  }

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans items-center justify-center">
      <div className="bg-white border border-red-200 rounded-lg p-6 max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h2 className="font-bold text-slate-900">{title}</h2>
        </div>
        <p className="text-slate-500 mb-4">
          {message}
        </p>
        {showRefreshButton && (
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded hover:bg-slate-800"
          >
            Refresh Page
          </button>
        )}
      </div>
    </div>
  )
}