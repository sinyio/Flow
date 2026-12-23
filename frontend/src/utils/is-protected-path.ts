const publicPages = new Set(['/', '/auth', '/auth/new-verification', '/auth/password-reset'])

export const isProtectedPath = (pathname: string) => !publicPages.has(pathname)

export function getPostLoginPath(next: string | null | undefined) {
  if (!next?.startsWith('/')) return '/feed'

  const origin = 'https://flowcarry.invalid'
  try {
    const target = new URL(next, origin)
    if (target.origin === origin && !target.pathname.startsWith('//') && isProtectedPath(target.pathname)) {
      return target.pathname + target.search + target.hash
    }
  } catch {
    return '/feed'
  }

  return '/feed'
}
