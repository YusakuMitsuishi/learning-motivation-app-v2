import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  try {
    // まず一時的にすべてのリクエストを通す（デバッグ用）
    return NextResponse.next()
    
    /* 一時コメントアウト - 動作確認後に有効化
    const { pathname } = request.nextUrl
    
    // 認証が不要なパス
    const publicPaths = ['/', '/login', '/auth']
    const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'))
    
    if (isPublicPath) {
      return NextResponse.next()
    }
    
    // 認証チェック（簡略化）
    const hasAuthCookie = request.cookies.has('supabase-auth-token')
    
    if (!hasAuthCookie) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    */
    
  } catch (error) {
    console.error('Middleware error:', error)
    return NextResponse.next()
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth (authentication routes)
     * - login (login page)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|auth|login|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}