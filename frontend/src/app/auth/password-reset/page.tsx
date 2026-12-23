import { PasswordResetView } from '@views/authorization/password-reset/view'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return <PasswordResetView token={typeof token === 'string' ? token : undefined} />
}
