import { redirect } from 'next/navigation'

import { me } from '@api/auth/me/api'
import { getServerAxiosInstance } from '@api/server-axios-instance'
import { getPostLoginPath } from '@utils/is-protected-path'
import AuthorizationView from '@views/authorization/view'

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo = getPostLoginPath(typeof next === 'string' ? next : undefined)
  const api = await getServerAxiosInstance()
  if (api.defaults.headers.Cookie) {
    const response = await me(api, { timeout: 3000 }).catch(() => null)
    if (response && 'userId' in response.data && response.data.userId) {
      redirect(returnTo)
    }
  }

  return <AuthorizationView returnTo={returnTo} />
}
