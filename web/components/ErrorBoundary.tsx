'use client'
import React from 'react'

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

interface ErrorBoundaryProps {
  children: React.ReactNode
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Filter out Chrome extension errors
    if (error.message?.includes('chrome.runtime.sendMessage') || 
        error.message?.includes('chrome-extension://')) {
      return { hasError: false, error: null }
    }
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Ignore Chrome extension errors
    if (error.message?.includes('chrome.runtime.sendMessage') || 
        error.message?.includes('chrome-extension://')) {
      console.warn('Ignoring Chrome extension error:', error.message)
      return
    }
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
            <p className="text-muted-foreground">{this.state.error.message}</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
