// Production smoke check: temporary user/chat are removed in finally.
const assert = require('node:assert/strict')
const { randomUUID, randomBytes } = require('node:crypto')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { hash } = require('argon2')
const { io } = require('socket.io-client')

async function main() {
  const origin = 'https://flowcarry.ru'
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })
  let user, chat, socket, cookie
  try {
    assert.equal((await fetch(origin)).status, 200)
    assert.equal((await fetch(`${origin}/api/auth/me`)).status, 401)
    console.log('HTTPS, homepage and anonymous auth: OK')
    const password = randomBytes(24).toString('base64url')
    user = await prisma.user.create({ data: {
      email: `deploy-${randomUUID()}@example.invalid`, password: await hash(password), isVerified: true,
    } })
    const login = await fetch(`${origin}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, password }),
    })
    assert.equal(login.status, 200)
    const setCookie = login.headers.get('set-cookie') || ''
    assert.match(setCookie, /HttpOnly/i)
    assert.match(setCookie, /Secure/i)
    cookie = setCookie.split(';')[0]
    assert.ok(cookie.startsWith('session='))
    const me = await fetch(`${origin}/api/auth/me`, { headers: { Cookie: cookie } })
    assert.equal(me.status, 200)
    assert.equal((await me.json()).userId, user.id)
    console.log('Login, secure cookie and Redis session: OK')

    chat = await prisma.chat.create({ data: { members: { create: { userId: user.id } } } })
    socket = io(`${origin}/chat`, {
      path: '/api/socket.io', extraHeaders: { Cookie: cookie }, transports: ['websocket'], reconnection: false,
    })
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WebSocket connection timeout')), 15000)
      socket.once('connect', () => { clearTimeout(timer); resolve() })
      socket.once('connect_error', error => { clearTimeout(timer); reject(error) })
    })
    const join = await socket.timeout(10000).emitWithAck('join', { chatId: chat.id })
    assert.equal(join.ok, true)
    const message = await socket.timeout(10000).emitWithAck('message', { chatId: chat.id, text: 'Deployment smoke check' })
    assert.equal(message.ok, true)
    const history = await fetch(`${origin}/api/chats/${chat.id}/messages`, { headers: { Cookie: cookie } })
    assert.equal(history.status, 200)
    console.log('WebSocket auth, room, message and HTTP history: OK')
    assert.equal((await fetch(`${origin}/storage/flow/users/default/avatar.svg`)).status, 200)
    assert.equal((await fetch(`${origin}/storage/flow/posts/default/post_image.jpg`)).status, 200)
    assert.equal((await fetch(`${origin}/storage/flow/`)).status, 403)
    console.log('Public images and denied bucket listing: OK')
  } finally {
    socket?.disconnect()
    if (cookie) await fetch(`${origin}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie } }).catch(() => {})
    if (chat) {
      await prisma.message.deleteMany({ where: { chatId: chat.id } })
      await prisma.chatMember.deleteMany({ where: { chatId: chat.id } })
      await prisma.chat.delete({ where: { id: chat.id } })
    }
    if (user) await prisma.user.delete({ where: { id: user.id } })
    await prisma.$disconnect()
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
