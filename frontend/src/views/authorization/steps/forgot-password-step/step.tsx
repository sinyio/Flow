'use client'

import { Button, Link, Text } from '@gravity-ui/uikit'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { ForgotPasswordFormValues } from 'src/types/authorization'

import { sendPasswordResetToken } from '@api/auth/send-password-reset-token'
import { useAxiosInstance } from '@api/use-axios-instance'

import { useAuthorizationStore } from '@utils/stores/authorization'

import { EmailField } from '@components/form'

import styles from './step.module.css'
import { forgotPasswordSchema } from './validation-schema'

export const ForgotPasswordStep = () => {
  const axiosInstance = useAxiosInstance()
  const setAuthorizationStep = useAuthorizationStore(store => store.setAuthorizationStep)
  const [delivery, setDelivery] = useState<'idle' | 'sent' | 'error'>('idle')
  const [sentEmail, setSentEmail] = useState('')

  const { control, formState, handleSubmit } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: '' },
    mode: 'onChange',
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async ({ email }: ForgotPasswordFormValues) => {
    setDelivery('idle')
    try {
      await sendPasswordResetToken({ email }, axiosInstance)
      setSentEmail(email)
      setDelivery('sent')
    } catch {
      setDelivery('error')
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className={styles.container}>
      <Text variant="body-1" className={styles.description}>
        Введите email, который вы использовали при регистрации.
      </Text>

      <EmailField<ForgotPasswordFormValues> controllerProps={{ control, name: 'email' }} />

      <div className={styles.actions}>
        <Button
          type="submit"
          size="xl"
          view="action"
          style={{ width: '100%' }}
          disabled={!formState.isValid || formState.isSubmitting}
          loading={formState.isSubmitting}
        >
          <Text variant="header-1">Отправить</Text>
        </Button>

        {delivery === 'sent' && (
          <div role="status">
            <Text>Письмо со ссылкой отправлено на {sentEmail}. Проверьте входящие и папку «Спам».</Text>
          </div>
        )}
        {delivery === 'error' && (
          <div role="alert">
            <Text color="danger">Не удалось отправить письмо. Проверьте адрес и попробуйте ещё раз.</Text>
          </div>
        )}

        <div className={styles.links}>
          <Link
            href="#"
            view="secondary"
            onClick={e => {
              e.preventDefault()
              setAuthorizationStep('sign-in')
            }}
          >
            Войти
          </Link>
          <Link
            href="#"
            view="secondary"
            onClick={e => {
              e.preventDefault()
              setAuthorizationStep('sign-up')
            }}
          >
            Создать аккаунт
          </Link>
        </div>
      </div>
    </form>
  )
}
