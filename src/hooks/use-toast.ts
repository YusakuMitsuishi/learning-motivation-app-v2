import { useState, useCallback } from 'react'

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'success' | 'destructive'
  duration?: number
}

let toastCounter = 0

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback(({ duration = 5000, ...props }: Omit<Toast, 'id'>) => {
    const id = (++toastCounter).toString()
    const newToast: Toast = { ...props, id, duration }

    setToasts((currentToasts) => [...currentToasts, newToast])

    // 指定時間後に自動削除
    setTimeout(() => {
      setToasts((currentToasts) => 
        currentToasts.filter((toast) => toast.id !== id)
      )
    }, duration)

    return {
      id,
      dismiss: () => {
        setToasts((currentToasts) => 
          currentToasts.filter((toast) => toast.id !== id)
        )
      },
      update: (updateProps: Partial<Toast>) => {
        setToasts((currentToasts) => 
          currentToasts.map((toast) => 
            toast.id === id ? { ...toast, ...updateProps } : toast
          )
        )
      }
    }
  }, [])

  const dismiss = useCallback((toastId: string) => {
    setToasts((currentToasts) => 
      currentToasts.filter((toast) => toast.id !== toastId)
    )
  }, [])

  return {
    toasts,
    toast,
    dismiss,
  }
}

// グローバルなtoast関数（コンポーネント外でも使用可能）
export const toast = ({ duration = 5000, ...props }: Omit<Toast, 'id'>) => {
  // この実装では、コンポーネント外からの呼び出しは制限される
  // 実際のアプリでは、React Contextまたは状態管理ライブラリを使用することを推奨
  console.warn('Global toast function called outside of component context')
  return { id: '', dismiss: () => {}, update: () => {} }
}