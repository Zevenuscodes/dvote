'use client'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import '../lib/suppress-extension-errors'

export function ClientErrorBoundary({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary>{children}</ErrorBoundary>
}
