'use client'

import { User } from '@supabase/supabase-js'
import Header from './header'
import { Toaster } from '@/components/ui/toaster'

interface AppLayoutProps {
  children: React.ReactNode
  user: User | null
  title?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '7xl' | 'full'
  className?: string
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md', 
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-full'
}

export default function AppLayout({ 
  children, 
  user, 
  title,
  maxWidth = '7xl',
  className = '' 
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      
      <main className={`${maxWidthClasses[maxWidth]} mx-auto px-4 py-6 sm:px-6 lg:px-8 ${className}`}>
        {title && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {title}
            </h1>
          </div>
        )}
        {children}
      </main>
      
      <Toaster />
    </div>
  )
}