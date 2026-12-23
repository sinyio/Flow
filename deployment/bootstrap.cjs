// Run once inside backend; redirect stdout to a root-only credentials file.
const { randomBytes } = require('node:crypto')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { hash } = require('argon2')
const sharp = require('sharp')
const { S3Client, CreateBucketCommand, PutBucketPolicyCommand, PutObjectCommand } = require('@aws-sdk/client-s3')

async function main() {
  const env = process.env
  const bucket = env.MINIO_BUCKET
  const s3 = new S3Client({
    endpoint: env.MINIO_HOST,
    region: 'us-east-1',
    forcePathStyle: true,
    credentials: { accessKeyId: env.MINIO_LOGIN, secretAccessKey: env.MINIO_PASSWORD },
  })
  try {
    await s3.send(new CreateBucketCommand({ Bucket: bucket }))
  } catch (error) {
    if (!['BucketAlreadyOwnedByYou', 'BucketAlreadyExists'].includes(error.name)) throw error
  }
  // Public images only. Chat attachments remain private.
  await s3.send(new PutBucketPolicyCommand({
    Bucket: bucket,
    Policy: JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: ['users', 'ads', 'posts'].map(prefix => `arn:aws:s3:::${bucket}/${prefix}/*`),
      }],
    }),
  }))
  const avatar = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" rx="128" fill="#e9eef5"/><circle cx="128" cy="96" r="44" fill="#94a3b8"/><path d="M40 242a88 88 0 0 1 176 0" fill="#94a3b8"/></svg>'
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: 'users/default/avatar.svg', Body: avatar, ContentType: 'image/svg+xml' }))
  const image = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#e9eef5' } }).jpeg().toBuffer()
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: 'posts/default/post_image.jpg', Body: image, ContentType: 'image/jpeg' }))
  console.error('Storage initialized; chat attachments are private')

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) })
  try {
    const existing = await prisma.user.findUnique({ where: { id: 'adminuser' } })
    if (existing) {
      console.error('Support/admin user already exists; credentials unchanged')
      return
    }
    const password = randomBytes(24).toString('base64url')
    await prisma.user.create({ data: {
      id: 'adminuser', email: 'info@flowcarry.ru', firstName: 'Поддержка', lastName: 'Флоу',
      role: 'ADMIN', isVerified: true, password: await hash(password),
      photo: `${env.MINIO_PUBLIC_BASE}/${bucket}/users/default/avatar.svg`,
    } })
    process.stdout.write(JSON.stringify({ email: 'info@flowcarry.ru', password }) + '\n')
    console.error('Support/admin user created')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
