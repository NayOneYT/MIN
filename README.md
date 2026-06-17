# MIN - Социальная сеть

## Стек технологий

- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Frontend**: Vue 3 (Composition API) + Tailwind CSS
- **БД**: PostgreSQL

## Функционал

1. **Авторизация**: Регистрация и вход (JWT токены)
2. **Профили пользователей**: Просмотр профиля, редактирование, посты пользователя
3. **Лента постов**: Создание, чтение, редактирование, удаление постов
4. **Друзья**: Отправка заявок в друзья, принятие/отклонение, список друзей
5. **Сообщества**: Создание сообществ, вступление/выход, посты в сообществах, администрирование

## Установка и запуск

### 1. Установка PostgreSQL

Установите PostgreSQL и создайте базу данных:

```sql
CREATE DATABASE min_db;
```

### 2. Настройка Backend

Перейдите в папку backend:

```bash
cd backend
```

Установите зависимости:

```bash
npm install
```

Настройте `.env` файл (создайте и заполните по примеру ниже):

```
DATABASE_URL="postgresql://postgres:(ваш пароль от PostgreSQL)@localhost:5432/min_db?schema=public"
JWT_SECRET="(рандомный набор символов)"
PORT=3001
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=
EMAIL_FROM=
```

Сгенерируйте Prisma client и выполните миграции:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Запустите backend:

```bash
npm run dev
```

### 3. Настройка Frontend

Перейдите в папку frontend:

```bash
cd frontend
```

Установите зависимости:

```bash
npm install
```

Запустите frontend:

```bash
npm run dev
```

## API Эндпоинты

### Auth
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Users
- `GET /api/users/me` - Текущий пользователь
- `GET /api/users/profile/:id` - Профиль пользователя
- `PUT /api/users/profile` - Обновить профиль
- `GET /api/users/search?q=` - Поиск пользователей

### Posts
- `GET /api/posts` - Все посты
- `GET /api/posts/user/:userId` - Посты пользователя
- `GET /api/posts/community/:communityId` - Посты сообщества
- `POST /api/posts` - Создать пост
- `PUT /api/posts/:id` - Обновить пост
- `DELETE /api/posts/:id` - Удалить пост

### Friendships
- `POST /api/friendships/request/:receiverId` - Отправить заявку
- `GET /api/friendships/requests` - Получить заявки
- `POST /api/friendships/accept/:requestId` - Принять заявку
- `POST /api/friendships/reject/:requestId` - Отклонить заявку
- `GET /api/friendships/friends` - Список друзей
- `DELETE /api/friendships/friends/:friendId` - Удалить друга

### Communities
- `POST /api/communities` - Создать сообщество
- `GET /api/communities` - Все сообщества
- `GET /api/communities/:id` - Детали сообщества
- `POST /api/communities/:id/join` - Вступить
- `POST /api/communities/:id/leave` - Выйти
- `GET /api/communities/:id/members` - Участники
- `DELETE /api/communities/:id` - Удалить сообщество

## Примечания

- JWT токен хранится в localStorage
- Все запросы к API логируются в консоль для отладки
