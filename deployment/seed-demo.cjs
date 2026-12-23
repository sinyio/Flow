// Fictional demonstration data. No real contacts or manufactured ratings.
const { randomBytes } = require('node:crypto')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
const { hash } = require('argon2')
const sharp = require('sharp')
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')

const people = [
  ['Анна', 'Соколова', 'FEMALE'], ['Дмитрий', 'Волков', 'MALE'],
  ['Екатерина', 'Морозова', 'FEMALE'], ['Алексей', 'Орлов', 'MALE'],
  ['Мария', 'Кузнецова', 'FEMALE'], ['Илья', 'Новиков', 'MALE'],
  ['Ольга', 'Лебедева', 'FEMALE'], ['Сергей', 'Павлов', 'MALE'],
  ['Полина', 'Зайцева', 'FEMALE'], ['Андрей', 'Смирнов', 'MALE'],
  ['Виктория', 'Фёдорова', 'FEMALE'], ['Михаил', 'Белов', 'MALE'],
  ['Дарья', 'Васильева', 'FEMALE'], ['Никита', 'Семёнов', 'MALE'],
  ['Алина', 'Крылова', 'FEMALE'], ['Роман', 'Макаров', 'MALE'],
  ['Юлия', 'Андреева', 'FEMALE'], ['Павел', 'Титов', 'MALE'],
  ['Софья', 'Егорова', 'FEMALE'], ['Артём', 'Ковалёв', 'MALE'],
]

// title, from, to, price RUB, weight kg, size cm, packaging, fragile, document, description
const parcels = [
  ['Коробка с книгами', 'Москва', 'Санкт-Петербург', 1800, 5.2, [35, 25, 20], 'BOX', false, false, 'Шесть книг в плотной коробке. Забрать вечером у метро Белорусская, передать у Московского вокзала. По времени могу подстроиться.'],
  ['Тёплые вещи для родителей', 'Санкт-Петербург', 'Москва', 1500, 3.1, [40, 30, 18], 'PACKAGE', false, false, 'Свитеры и шарфы, всё чистое и упаковано в пакет. Встреча у метро Парк Победы. В Москве получатель встретит у вокзала.'],
  ['Конверт с копиями документов', 'Казань', 'Москва', 900, 0.2, [32, 24, 1], 'ENVELOPE', false, true, 'Запечатанный конверт А4 с копиями учебных документов. Не сгибать. Могу привезти к железнодорожному вокзалу перед отправлением.'],
  ['Детские игрушки в коробке', 'Нижний Новгород', 'Казань', 1200, 2.4, [38, 28, 22], 'BOX', false, false, 'Конструктор и мягкая игрушка для племянника. Без батареек и жидкостей. Коробка заклеена, содержимое покажу при встрече.'],
  ['Керамические чашки ручной работы', 'Москва', 'Воронеж', 1700, 1.8, [30, 25, 20], 'BOX', true, false, 'Четыре чашки, каждая отдельно в пузырчатой плёнке. Нужна аккуратная перевозка, сверху ничего тяжёлого не ставить.'],
  ['Зарядка и чехол для ноутбука', 'Екатеринбург', 'Челябинск', 800, 0.9, [36, 27, 8], 'PACKAGE', false, false, 'Забыли зарядное устройство и чехол после поездки. Аккумуляторов нет. Передача в центре города, встречу согласуем в чате.'],
  ['Настольная игра в подарок', 'Самара', 'Тольятти', 700, 1.6, [32, 32, 10], 'BOX', false, false, 'Новая настольная игра в заводской упаковке. Желательно довезти без повреждения углов коробки. Получатель может встретить после 18:00.'],
  ['Фотоальбом для бабушки', 'Ростов-на-Дону', 'Краснодар', 1000, 1.1, [30, 28, 6], 'BOX', false, false, 'Семейный фотоальбом в защитной коробке. Не мочить и не сгибать. Забрать можно днём или вечером по договорённости.'],
  ['Спортивная форма и кроссовки', 'Краснодар', 'Сочи', 1300, 2.0, [38, 28, 18], 'PACKAGE', false, false, 'Чистая спортивная форма и пара кроссовок в тканевом мешке. Удобно передать у вокзала Краснодар-1. В Сочи получатель подъедет сам.'],
  ['Набор для рисования', 'Новосибирск', 'Томск', 1100, 1.4, [42, 30, 8], 'BOX', false, false, 'Альбомы, карандаши и сухая пастель. Красок и растворителей нет. Нужна доставка до конца указанного периода.'],
  ['Шарф и варежки в подарок', 'Пермь', 'Екатеринбург', 900, 0.6, [28, 22, 10], 'PACKAGE', false, false, 'Небольшой подарок в упаковке. Можно везти в рюкзаке, места занимает немного. Встреча около центрального вокзала.'],
  ['Запчасти для велосипеда', 'Воронеж', 'Белгород', 1000, 1.7, [30, 20, 12], 'BOX', false, false, 'Пара педалей и новая цепь, без смазки и жидкостей. Детали упакованы отдельно. Содержимое можно проверить при передаче.'],
  ['Сувениры из поездки', 'Калининград', 'Москва', 1600, 1.3, [28, 22, 16], 'BOX', true, false, 'Несколько небольших керамических сувениров. Упакованы в плёнку и коробку. Только вещи, без еды, напитков и жидкостей.'],
  ['Учебники и рабочие тетради', 'Уфа', 'Казань', 1400, 4.3, [35, 26, 18], 'BOX', false, false, 'Комплект учебников для занятий. Коробка с ручкой, удобно переносить. В Казани встреча рядом с метро Козья слобода.'],
  ['Плед для сестры', 'Ярославль', 'Москва', 900, 1.5, [38, 30, 16], 'PACKAGE', false, false, 'Мягкий плед в вакуумном пакете. Не хрупкий, запахов нет. Подъеду к вокзалу или к удобному месту в центре.'],
  ['Конверт с открытками', 'Тверь', 'Санкт-Петербург', 800, 0.3, [25, 18, 3], 'ENVELOPE', false, false, 'Набор авторских открыток в жёстком конверте. Просьба не сгибать. Получатель встретит у станции метро по вашему маршруту.'],
  ['Настольная лампа', 'Владимир', 'Нижний Новгород', 1200, 2.2, [40, 25, 22], 'BOX', true, false, 'Небольшая лампа с металлическим основанием. Плафон защищён картоном и плёнкой. Желательно перевозить в салоне автомобиля.'],
  ['Форма для занятий танцами', 'Тула', 'Москва', 750, 0.8, [30, 24, 10], 'PACKAGE', false, false, 'Костюм и сменная обувь после выступления. Всё в закрытом пакете. Можно забрать утром у вокзала Тула-1.'],
  ['Пазл и детские книжки', 'Рязань', 'Воронеж', 1100, 2.1, [34, 26, 15], 'BOX', false, false, 'Подарок ребёнку: пазл и три книжки. Коробка небольшая, без хрупких предметов. Готова заранее согласовать удобное время встречи.'],
  ['Зимняя куртка', 'Омск', 'Новосибирск', 1500, 1.9, [42, 32, 18], 'PACKAGE', false, false, 'Куртка после химчистки, сложена в плотный пакет. Не срочно, главное — доставить в пределах указанных дат. Получатель подъедет к вокзалу.'],
]

// title, accentColor, content
const mediaPosts = [
  ['Как безопасно упаковать хрупкую посылку перед передачей', '#4a7c59',
    'Хрупкие вещи — керамика, стекло, сувениры и небольшие приборы — требуют отдельной защиты ещё до встречи с курьером.\n\nЗаверните каждый предмет в два-три слоя пузырчатой плёнки, а пустоты в коробке заполните плотной бумагой или тканью, чтобы внутри ничего не болталось. При встрече оставьте возможность быстро заглянуть в коробку и затем заклейте её скотчем.'],
  ['Передача и получение по кодам: как устроена защита сделки', '#3b6ea5',
    'Во Флоу передача посылки и её выдача получателю фиксируются отдельными кодами подтверждения.\n\nОтправитель называет код при передаче вещи курьеру, а получатель — в момент, когда посылка уже в руках. Такой порядок помогает обеим сторонам видеть статус доставки и исключает споры о том, состоялась ли передача.'],
  ['Что важно согласовать в чате до подтверждения курьера', '#6b5b95',
    'Короткий разговор в чате экономит время на встрече. Перед тем как закрепить исполнителя, уточните точные габариты, реальный вес и тип упаковки.\n\nЗаранее выберите удобную точку передачи — например, выход у метро или вход на вокзал — и договоритесь о временном окне, чтобы никому не пришлось ждать.'],
  ['Как передавать документы и открытки без заломов', '#b5651d',
    'Бумаги, справки, учебные копии и открытки лучше перевозить в плотном картонном конверте формата А4 с защитной вставкой.\n\nЕсли на улице дождь или снег, положите конверт дополнительно в зип-пакет. В описании объявления обязательно отметьте признак «Документ», чтобы курьер сразу понимал формат посылки.'],
  ['Советы курьерам: как брать посылки по пути без лишних крюков', '#2e7d6b',
    'Если вы уже едете между городами на поезде или машине, посмотрите активные объявления по своему маршруту в ленте.\n\nВыбирайте заказы с точками передачи рядом с вокзалами или крупными станциями метро и закладывайте 15–20 минут запаса до отправления, чтобы спокойно проверить содержимое.'],
  ['На что смотреть в профиле и отзывах перед выбором попутчика', '#5b7083',
    'Рейтинги заказчика и курьера в профиле считаются раздельно, поэтому сразу видно, в какой роли пользователь уже завершал доставки.\n\nОбращайте внимание на количество выполненных сделок, комментарии после поездок и понятное заполнение контактов — это помогает принимать решение спокойно.'],
  ['Правила безопасности: что нельзя передавать через сервис', '#9e4747',
    'Через сервис запрещено передавать любые запрещённые законом предметы, легковоспламеняющиеся жидкости, аэрозоли, взрывоопасные вещества и неизвестные закрытые ёмкости.\n\nКурьер вправе попросить показать содержимое посылки при передаче. Открытая проверка защищает и отправителя, и исполнителя.'],
  ['Как пригласить получателя по ссылке, если посылку забирает другой человек', '#4d6a92',
    'Если вы отправляете посылку родственнику, коллеге или другу в другом городе, в объявлении можно сгенерировать ссылку-приглашение для получателя.\n\nПосле перехода по ссылке получатель подключается к сделке, видит детали доставки и сможет подтвердить получение посылки своим кодом.'],
]

async function main() {
  const env = process.env
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) })
  const userIds = people.map((_, i) => `demo-user-${String(i + 1).padStart(2, '0')}`)
  const adIds = parcels.map((_, i) => `demo-ad-${String(i + 1).padStart(2, '0')}`)
  const postIds = mediaPosts.map((_, i) => `demo-post-${String(i + 1).padStart(2, '0')}`)
  try {
    if (process.argv.includes('--remove')) {
      // Protect any subsequent interactions by real users; never cascade blindly.
      await prisma.$transaction(async tx => {
        const interactions = await Promise.all([
          tx.adResponse.count({ where: { adId: { in: adIds } } }),
          tx.chat.count({ where: { adId: { in: adIds } } }),
          tx.review.count({ where: { adId: { in: adIds } } }),
          tx.mediaComment.count({ where: { postId: { in: postIds } } }),
          tx.mediaPostLike.count({ where: { postId: { in: postIds } } }),
          tx.mediaPostFavorite.count({ where: { postId: { in: postIds } } }),
          tx.complaint.count({ where: { OR: [{ targetAdId: { in: adIds } }, { targetUserId: { in: userIds } }, { targetPostId: { in: postIds } }] } }),
          tx.chatMember.count({ where: { userId: { in: userIds } } }),
        ])
        if (interactions.some(Boolean)) throw new Error('Demo records have interactions; review them before removal')
        await tx.mediaPost.deleteMany({ where: { id: { in: postIds } } })
        await tx.ad.deleteMany({ where: { id: { in: adIds } } })
        await tx.user.deleteMany({ where: { id: { in: userIds } } })
      })
      console.log('Removed demo users, ads, and media posts; storage images retained')
      return
    }
    const s3 = new S3Client({ endpoint: env.MINIO_HOST, region: 'us-east-1', forcePathStyle: true,
      credentials: { accessKeyId: env.MINIO_LOGIN, secretAccessKey: env.MINIO_PASSWORD } })
    const colors = ['#dce8f4', '#eee2d9', '#dce9df', '#e7e0ef', '#e9e4d8']
    const accountHashes = await Promise.all(people.map(() => hash(randomBytes(32).toString('hex'))))
    const midnight = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()) + 'T09:00:00+03:00')
    for (let i = 0; i < people.length; i++) {
      const [firstName, lastName, gender] = people[i]
      const userId = userIds[i], adId = adIds[i]
      const avatar = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" rx="128" fill="${colors[i % 5]}"/><circle cx="128" cy="96" r="43" fill="#718096"/><path d="M38 252a90 90 0 0 1 180 0" fill="#718096"/></svg>`
      await s3.send(new PutObjectCommand({ Bucket: env.MINIO_BUCKET, Key: `users/${userId}/avatar.svg`, Body: avatar, ContentType: 'image/svg+xml' }))
      const [title, fromCity, toCity, price, weight, size, packaging, isFragile, isDocument, text] = parcels[i]
      const parcelShape = packaging === 'ENVELOPE'
        ? '<rect x="230" y="200" width="500" height="310" rx="12" fill="#f5eddc" stroke="#d7cbb4" stroke-width="3"/><path d="M235 205L480 380L725 205M235 505L405 355M725 505L555 355" fill="none" stroke="#d7cbb4" stroke-width="4"/>'
        : packaging === 'PACKAGE'
          ? '<path d="M300 180Q480 145 660 180L705 540Q480 575 255 540Z" fill="#e8ddd0"/><path d="M300 180Q480 220 660 180M330 185L300 525M630 185L660 525" fill="none" stroke="#bcaa94" stroke-width="6"/><path d="M395 180Q480 65 565 180" fill="none" stroke="#8d7c68" stroke-width="14"/>'
          : '<path d="M260 230L480 150L710 230L480 320Z" fill="#d5b68f"/><path d="M260 230L480 320V570L260 470Z" fill="#b58a5c"/><path d="M480 320L710 230V470L480 570Z" fill="#c79c6c"/><path d="M365 192L595 275L595 355L555 370V292L325 208Z" fill="#f0dec1"/><rect x="515" y="385" width="105" height="60" rx="4" fill="#f5eddf"/>'
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720"><rect width="960" height="720" fill="${colors[i % 5]}"/><ellipse cx="480" cy="585" rx="250" ry="35" fill="#000" opacity=".07"/>${parcelShape}</svg>`
      const picture = await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer()
      await s3.send(new PutObjectCommand({ Bucket: env.MINIO_BUCKET, Key: `ads/${adId}/image`, Body: picture, ContentType: 'image/jpeg' }))
      const createdAt = new Date(midnight.getTime() - (30 - i) * 86400000)
      const userData = { firstName, lastName, gender, contacts: 'Демонстрационный профиль. Реальные контакты не указаны.',
        photo: `${env.MINIO_PUBLIC_BASE}/${env.MINIO_BUCKET}/users/${userId}/avatar.svg`, isVerified: true }
      const startDate = new Date(midnight.getTime() + (1 + i % 10) * 86400000)
      const endDate = new Date(startDate.getTime() + (2 + i % 4) * 86400000)
      const adData = { title, fromCity, toCity, price, weight, length: size[0], width: size[1], height: size[2],
        packaging, isFragile, isDocument, startDate, endDate, status: 'ACTIVE', authorId: userId, senderId: userId,
        image: `${env.MINIO_PUBLIC_BASE}/${env.MINIO_BUCKET}/ads/${adId}/image`,
        description: `${text}\n\nДемонстрационное объявление: данные вымышлены.`, deletedAt: null }
      await prisma.$transaction(async tx => {
        await tx.user.upsert({ where: { id: userId }, update: userData, create: { id: userId,
          email: `demo.user${String(i + 1).padStart(2, '0')}@example.invalid`, password: accountHashes[i], createdAt, ...userData } })
        await tx.ad.upsert({ where: { id: adId }, update: adData, create: { id: adId,
          createdAt: new Date(midnight.getTime() - (20 - i) * 3600000), ...adData } })
      })
    }
    for (let i = 0; i < mediaPosts.length; i++) {
      const [title, accent, body] = mediaPosts[i]
      const postId = postIds[i], authorId = userIds[i % userIds.length]
      const bg = colors[i % colors.length]
      const postSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="700"><rect width="1920" height="700" fill="${bg}"/><circle cx="1620" cy="140" r="240" fill="${accent}" opacity="0.12"/><circle cx="320" cy="590" r="200" fill="${accent}" opacity="0.10"/><rect x="780" y="170" width="360" height="360" rx="48" fill="#ffffff" opacity="0.92"/><rect x="850" y="250" width="220" height="28" rx="14" fill="${accent}" opacity="0.85"/><rect x="850" y="310" width="170" height="20" rx="10" fill="#94a3b8" opacity="0.6"/><rect x="850" y="352" width="200" height="20" rx="10" fill="#94a3b8" opacity="0.45"/><circle cx="1070" cy="435" r="34" fill="${accent}" opacity="0.2"/><path d="M1055 435l10 10 20-22" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      const cover = await sharp(Buffer.from(postSvg)).jpeg({ quality: 85 }).toBuffer()
      await s3.send(new PutObjectCommand({ Bucket: env.MINIO_BUCKET, Key: `posts/${postId}/image`, Body: cover, ContentType: 'image/jpeg' }))
      const postData = {
        title,
        content: `${body}\n\nДемонстрационный материал Флоу.`,
        image: `${env.MINIO_PUBLIC_BASE}/${env.MINIO_BUCKET}/posts/${postId}/image`,
        authorId,
        deletedAt: null,
      }
      await prisma.mediaPost.upsert({
        where: { id: postId },
        update: postData,
        create: { id: postId, createdAt: new Date(midnight.getTime() - (mediaPosts.length - i) * 7200000), ...postData },
      })
    }
    const [users, ads, posts] = await Promise.all([
      prisma.user.count({ where: { id: { in: userIds } } }),
      prisma.ad.count({ where: { id: { in: adIds } } }),
      prisma.mediaPost.count({ where: { id: { in: postIds } } }),
    ])
    console.log(JSON.stringify({ demoUsers: users, demoAds: ads, demoPosts: posts }))
  } finally { await prisma.$disconnect() }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
