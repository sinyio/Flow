import axios, { isAxiosError, type AxiosInstance } from 'axios'

import { isProtectedPath } from '@utils/is-protected-path'
import { isSessionNotFoundInApiMessage } from '@utils/session-not-found'

export function resolveApi(path: string, axiosInstance?: AxiosInstance) {
  return {
    client: axiosInstance ?? axios,
    url: axiosInstance ? path : `${process.env.NEXT_PUBLIC_API_HOST}${path}`,
  }
}

export function createApiClient(baseURL: string) {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  instance.interceptors.response.use(
    response => response,
    error => {
      if (!isAxiosError(error)) {
        return Promise.reject(error)
      }

      const status = error.response?.status
      const data = error.response?.data as { message?: unknown } | undefined

      const isUnauthorized = status === 401 || isSessionNotFoundInApiMessage(data?.message)

      if (isUnauthorized && typeof window !== 'undefined') {
        const path = window.location.pathname

        if (isProtectedPath(path)) {
          const next = new URLSearchParams({ next: path + window.location.search })
          window.location.replace(`/auth?${next}`)

          return new Promise(() => {
            /* редирект в процессе; не пробрасываем в UI */
          })
        }
      }

      return Promise.reject(error)
    }
  )

  return instance
}
