'use client'

import React from 'react'
import { AlertTriangle } from 'lucide-react'

// Error Boundary Component for Dashboard
class DashboardErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Dashboard error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans items-center justify-center">
          <div className="bg-white border border-red-200 rounded-lg p-6 max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h2 className="font-bold text-slate-900">Dashboard Error</h2>
            </div>
            <p className="text-slate-500 mb-4">
              Unable to load dashboard. Please try refreshing the page.
            </p>
            <RefreshButton />
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Client component for the refresh button
function RefreshButton() {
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

export { DashboardErrorBoundary }