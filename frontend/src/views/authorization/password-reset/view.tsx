'use client'

import { Button, Text, TextInput } from '@gravity-ui/uikit'
import { isAxiosError } from 'axios'
import Link from 'next/link'
import { useState, type FormEvent } from 'react'

import { passwordReset } from '@api/auth/password-reset'
import { useAxiosInstance } from '@api/use-axios-instance'

export function PasswordResetView({ token }: { token?: string }) {
  const api = useAxiosInstance()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [complete, setComplete] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || pending || complete) return

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password)) {
      setError('Используйте минимум 8 символов, заглавную и строчную латинские буквы, цифру и спецсимвол.')
      return
    }

    if (password !== confirmation) {
      setError('Пароли не совпадают.')
      return
    }

    setError('')
    setPending(true)
    try {
      await passwordReset({ token, password }, api)
      setPassword('')
      setConfirmation('')
      setComplete(true)
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      setError(
        status === 400 || status === 404
          ? 'Проверьте ссылку или запросите новое письмо для восстановления пароля.'
          : 'Не удалось сохранить пароль. Попробуйте ещё раз.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main style={{ maxWidth: 440, margin: '0 auto', padding: '100px 24px 48px' }}>
      <Text as="h1" variant="header-2">Восстановление пароля</Text>
      {complete ? (
        <p role="status">Пароль изменён. Теперь можно войти с новым паролем.</p>
      ) : token ? (
        <form onSubmit={submit} style={{ display: 'grid', gap: 16, margin: '24px 0' }}>
          <label>
            Новый пароль
            <TextInput type="password" autoComplete="new-password" value={password}
              onUpdate={setPassword} disabled={pending} />
          </label>
          <label>
            Повторите пароль
            <TextInput type="password" autoComplete="new-password" value={confirmation}
              onUpdate={setConfirmation} disabled={pending} />
          </label>
          {error && <Text color="danger" role="alert">{error}</Text>}
          <Button type="submit" view="action" loading={pending}>Сохранить пароль</Button>
        </form>
      ) : (
        <p>Откройте ссылку из письма или запросите новое письмо на странице входа.</p>
      )}
      <Link href="/auth">Перейти ко входу</Link>
    </main>
  )
}
