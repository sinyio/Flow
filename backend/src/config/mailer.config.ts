import { ConfigService } from '@nestjs/config'
import { MailerOptions } from '@nestjs-modules/mailer'
import { parseBoolean } from '../utils/parse-boolean.util'

export const getMailerConfig = async (configService: ConfigService): Promise<MailerOptions> => ({
  transport: {
    host: configService.getOrThrow('MAIL_HOST'),
    port: Number(configService.getOrThrow('MAIL_PORT')),
    secure: parseBoolean(configService.getOrThrow('MAIL_SECURE')),
    connectionTimeout: 10000,
    tls: {
      servername: configService.get<string>('MAIL_TLS_SERVERNAME'),
    },
    auth: {
      user: configService.getOrThrow<string>('MAIL_LOGIN'),
      pass: configService.getOrThrow('MAIL_PASSWORD'),
    },
  },
  defaults: {
    from: configService.getOrThrow('MAIL_LOGIN'),
  },
})
