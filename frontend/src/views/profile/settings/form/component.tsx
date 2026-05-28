import { dateTimeParse } from '@gravity-ui/date-utils'
import { Button, Text, useToaster } from '@gravity-ui/uikit'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'

import { Modal } from 'src/ui-kit'

import { logout } from '@api/auth'
import { useAxiosInstance } from '@api/use-axios-instance'
import { deleteUser } from '@api/user/delete-user'
import { TUser } from '@api/user/get-user'
import { updateUser, type TUpdateUserRequest } from '@api/user/update-user'

import { emitAuthChange } from '@utils/auth-events'
import { normalizeApiMessage } from '@utils/session-not-found'

import { EmailField } from '@components/form'
import { DatePickerField } from '@components/form/date-picker-field/field'
import { PasswordField } from '@components/form/password-field/field'
import { SelectField } from '@components/form/select-field/field'
import { TextField } from '@components/form/text-field/field'
import { PasswordRequirements } from '@components/templates/password-requirements'

import styles from './component.module.css'
import { sex } from './constants'
import { TSettingsFormValues } from './types'
import { settingsSchema } from './validation-schema'

export interface ISettingsFormProps {
  user: TUser
  photo?: File | null
  onPhotoSubmitted?: () => void
}

const toIsoDateOrUndefined = (value: string): string | undefined => {
  if (!value) return undefined

  const parsed = dateTimeParse(value, { allowRelative: false })

  if (!parsed?.isValid()) return undefined

  return parsed.toDate().toISOString()
}

const emptyToUndefined = (value: string | undefined): string | undefined =>
  value && value.length > 0 ? value : undefined

export const SettingsForm = ({ user, photo, onPhotoSubmitted }: ISettingsFormProps) => {
  const { control, handleSubmit, formState, watch, setValue, clearErrors } = useForm<TSettingsFormValues>({
    defaultValues: {
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      sex: user.gender ?? '',
      dateOfBirth: user.dateOfBirth ?? '',
      contacts: '',
      currentPassword: '',
      password: '',
    },
    mode: 'onChange',
    resolver: zodResolver(settingsSchema),
  })

  const axiosInstance = useAxiosInstance()
  const { add } = useToaster()
  const router = useRouter()
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const [currentPassword, password] = watch(['currentPassword', 'password'])

  const onSubmit: SubmitHandler<TSettingsFormValues> = async data => {
    try {
      const payload: TUpdateUserRequest = {
        firstName: emptyToUndefined(data.firstName),
        lastName: emptyToUndefined(data.lastName),
        gender: emptyToUndefined(data.sex || undefined),
        dateOfBirth: toIsoDateOrUndefined(data.dateOfBirth),
        contacts: emptyToUndefined(data.contacts),
        photo: photo ?? undefined,
      }

      const { data: body } = await updateUser(payload, axiosInstance)

      if ('status' in body && body.status === 'ok') {
        onPhotoSubmitted?.()
        add({
          isClosable: true,
          theme: 'success',
          name: 'settings_save_ok',
          title: 'Сохранено',
          content: 'Данные профиля обновлены.',
        })

        return
      }

      const apiMessage = 'message' in body ? body.message : 'Не удалось сохранить изменения'

      console.error('[SettingsForm] updateUser rejected:', body)
      add({
        isClosable: true,
        theme: 'warning',
        name: 'settings_save_error',
        title: 'Ошибка',
        content: apiMessage,
      })
    } catch (error: unknown) {
      console.error('[SettingsForm] updateUser failed:', error)

      let message = 'Произошла ошибка при сохранении'

      if (isAxiosError(error)) {
        const errBody = error.response?.data as { message?: unknown } | undefined

        message = normalizeApiMessage(errBody?.message) ?? error.message ?? message
      }

      add({
        isClosable: true,
        theme: 'warning',
        name: 'settings_save_error',
        title: 'Ошибка',
        content: message,
      })
    }
  }

  const handleLogout = () => {
    logout(axiosInstance)
      .then(() => {
        emitAuthChange()
        router.push('/')
      })
      .catch((error: unknown) => {
        console.error('[SettingsForm] logout failed:', error)
        add({
          isClosable: true,
          theme: 'warning',
          name: 'logout_error',
          title: 'Ошибка',
          content: 'Не удалось выйти из аккаунта.',
        })
      })
      .finally(() => setLogoutModalOpen(false))
  }

  const handleDeleteUser = () => {
    void deleteUser(axiosInstance).catch((error: unknown) => {
      console.error('[SettingsForm] deleteUser failed:', error)
      add({
        isClosable: true,
        theme: 'warning',
        name: 'delete_user_error',
        title: 'Ошибка',
        content: 'Не удалось удалить профиль.',
      })
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <div className={styles.fields}>
        <TextField size="xl" label="Имя:" controllerProps={{ control, name: 'firstName' }} />

        <TextField size="xl" label="Фамилия:" controllerProps={{ control, name: 'lastName' }} />

        <SelectField
          size="xl"
          label="Пол:"
          options={sex}
          controllerProps={{ control, name: 'sex' }}
          width="max"
        />

        <DatePickerField
          size="xl"
          label="День рождения:"
          controllerProps={{ control, name: 'dateOfBirth' }}
        />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitleBlock}>
          <Text variant="header-2">Контакты</Text>
          <Text variant="body-2" color="secondary">
            Другие пользователи не увидят ваши контакты, пока вы ими не поделитесь
          </Text>
        </div>
        <EmailField size="xl" controllerProps={{ control, name: 'contacts' }} />
      </div>

      <Button
        type="submit"
        size="xl"
        className={styles.saveButton}
        disabled={formState.isSubmitting}
        onClick={() => {
          setValue('currentPassword', '')
          setValue('password', '')
          clearErrors(['currentPassword', 'password'])
        }}
      >
        Сохранить
      </Button>

      <div className={styles.section}>
        <div className={styles.sectionTitleBlock}>
          <Text variant="header-2">Сменить пароль</Text>
          <Text variant="body-2" color="secondary">
            Подтверждение придет вам на почту
          </Text>
        </div>

        <div className={styles.fields}>
          <PasswordField
            size="xl"
            placeholder="Введите текущий пароль"
            controllerProps={{ control, name: 'currentPassword' }}
          />

          <div>
            <PasswordField
              size="xl"
              placeholder="Введите новый пароль"
              controllerProps={{ control, name: 'password' }}
            />
            <div className={styles.requirementsBlock}>
              <PasswordRequirements control={control} />
            </div>
          </div>
        </div>

        <Button
          type="submit"
          size="xl"
          className={styles.saveButton}
          disabled={formState.isSubmitting || !currentPassword || !password}
        >
          Сменить пароль
        </Button>
      </div>

      <div className={styles.section}>
        <Text variant="header-2">Управление</Text>
        <div className={styles.managementButtons}>
          <Button
            type="button"
            size="xl"
            onClick={() => setLogoutModalOpen(true)}
            className={styles.actionButton}
          >
            Выйти
          </Button>
          <Button
            type="button"
            size="xl"
            onClick={handleDeleteUser}
            view="outlined-danger"
            className={styles.actionButton}
          >
            Удалить профиль
          </Button>
        </div>
      </div>

      <Modal open={logoutModalOpen} onOpenChange={setLogoutModalOpen}>
        <div className={styles.logoutModal}>
          <Text variant="header-2">Выйти из аккаунта?</Text>
          <div className={styles.logoutModalActions}>
            <Button onClick={() => setLogoutModalOpen(false)}>Отмена</Button>
            <Button view="action" onClick={handleLogout}>
              Выйти
            </Button>
          </div>
        </div>
      </Modal>
    </form>
  )
}
