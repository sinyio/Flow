'use client'

import { Text } from '@gravity-ui/uikit'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'

import { TAuthorizationStep, useAuthorizationStore } from '@utils/stores/authorization'
import { useCurrentUserStore } from '@utils/stores/current-user'

import { LiquidGlassBlock } from '@components/global/liquid-glass-block'

import { ForgotPasswordStep } from './steps/forgot-password-step/step'
import { SignInStep } from './steps/sign-in-step/step'
import { SignUpStep } from './steps/sign-up-step/step'
import styles from './view.module.css'

const headerMap: Record<TAuthorizationStep, string> = {
  'sign-up': 'Регистрация',
  'sign-in': 'Вход',
  'forgot-password': 'Восстановление пароля',
  'check-email': 'Проверьте почту',
}

const stepsMap: Record<Exclude<TAuthorizationStep, 'sign-in'>, ReactNode> = {
  'sign-up': <SignUpStep />,
  'forgot-password': <ForgotPasswordStep />,
  'check-email': <div>Вы успешно зарегистрировались</div>,
}

const AuthorizationView = ({ returnTo }: { returnTo: string }) => {
  const { authorizationStep } = useAuthorizationStore(store => store)
  const userId = useCurrentUserStore(store => store.userId)
  const router = useRouter()

  useEffect(() => {
    if (userId) router.replace(returnTo)
  }, [returnTo, router, userId])

  if (userId) return null

  return (
    <div className={styles.authRoot}>
      <div aria-hidden="true" className={styles.background}>
        <Image
          priority
          fill
          className={styles.backgroundImage}
          alt=""
          src="/authorization/authorization-background.webp"
        />
      </div>
      <div className={styles.authInner}>
        <div className={styles.content}>
          <LiquidGlassBlock className={styles.glassBlock}>
            <Text variant="display-3" className={styles.title}>
              {headerMap[authorizationStep]}
            </Text>

            <div className={styles.divider} />

            {authorizationStep === 'sign-in' ? <SignInStep returnTo={returnTo} /> : stepsMap[authorizationStep]}
          </LiquidGlassBlock>
        </div>
      </div>
    </div>
  )
}

export default AuthorizationView
