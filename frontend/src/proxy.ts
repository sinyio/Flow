import { NextResponse, type NextRequest } from 'next/server'

import { isProtectedPath } from './utils/is-protected-path'

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (!isProtectedPath(pathname)) return NextResponse.next()

  const sessionName = process.env.SESSION_NAME ?? 'session'
  const apiHost = process.env.INTERNAL_API_HOST ?? process.env.NEXT_PUBLIC_API_HOST
  if (apiHost && request.cookies.has(sessionName)) {
    try {
      const response = await fetch(`${apiHost.replace(/\/$/, '')}/auth/me`, {
        headers: { cookie: request.headers.get('cookie') ?? '' },
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      })
      if (response.ok && (await response.json()).userId) return NextResponse.next()
    } catch {
      // Protected pages require a session that the backend can confirm.
    }
  }

  const destination = request.nextUrl.clone()
  destination.pathname = '/auth'
  destination.search = ''
  destination.searchParams.set('next', pathname + search)
  const response = NextResponse.redirect(destination)
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = {
  matcher: ['/((?!api/|api-proxy/|socket\\.io/|storage/|_next/|.*\\.(?:ico|png|jpe?g|webp|svg|gif|css|woff2?|eot|ttf|webmanifest)$).*)'],
}
