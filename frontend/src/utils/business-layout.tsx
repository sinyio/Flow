'use client'

import { ThemeProvider } from '@gravity-ui/uikit'
import { useEffect, type ReactNode } from 'react'

import { useAxiosInstance } from '@api/use-axios-instance'

import { ServerData, TServerData } from './server-data-provider'
import { useCurrentUserStore } from './stores/current-user'

interface BusinessLayoutProps {
  children?: ReactNode
  serverData: TServerData
}

export const BusinessLayout = ({ children, serverData }: BusinessLayoutProps) => {
  const axiosInstance = useAxiosInstance()
  const { fetch: fetchCurrentUser } = useCurrentUserStore()

  useEffect(() => {
    void fetchCurrentUser(axiosInstance)
  }, [axiosInstance, fetchCurrentUser])

  return (
    <ServerData.Provider value={serverData}>
      <ThemeProvider scoped theme="light">
        {children}
      </ThemeProvider>
    </ServerData.Provider>
  )
}
