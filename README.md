# Residence Management API

REST API для учёта заявок на проживание и заселений в студенческое общежитие.

## Технологии

- Node.js (JavaScript ES Modules)
- Express.js
- PostgreSQL
- Prisma ORM
- JWT и bcryptjs

## Требования

Установленные Node.js 20+ и PostgreSQL 16+.

## Установка

1. Откройте папку проекта в VS Code.
2. Установите зависимости:

   ```bash
   npm install
   ```

3. Скопируйте `.env.example` в `.env`.
4. В `DATABASE_URL` укажите пароль PostgreSQL-пользователя `postgres`. Не публикуйте `.env`.
5. Укажите собственное длинное значение `JWT_SECRET`.
6. Подготовьте Prisma и таблицы:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

7. Добавьте тестовые данные:

   ```bash
   npm run prisma:seed
   ```

8. Запустите сервер:

   ```bash
   npm run dev
   ```

Проверка: откройте `http://localhost:3000/api/health`.

## Тестовый администратор

- Email: `admin@residence.local`
- Пароль по умолчанию: `Admin12345!`

Для изменения пароля добавьте `ADMIN_PASSWORD` в `.env` до запуска `npm run prisma:seed`. После первого входа рекомендуется заменить тестовые учётные данные.

## Авторизация

После входа скопируйте `data.token` из ответа. Для защищённых запросов передавайте заголовок:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

Публичная регистрация всегда создаёт пользователя с ролью `USER`. Назначение роли `ADMIN` через регистрацию невозможно.

## Основные маршруты

| Метод | URL | Доступ | Назначение |
|---|---|---|---|
| POST | `/api/auth/register` | Guest | Регистрация |
| POST | `/api/auth/login` | Guest | Вход и получение JWT |
| GET | `/api/rooms` | Guest | Список комнат |
| GET | `/api/rooms/:id` | Guest | Комната по ID, включая активные заселения |
| POST | `/api/rooms` | Admin | Создать комнату |
| PATCH | `/api/rooms/:id` | Admin | Изменить комнату |
| DELETE | `/api/rooms/:id` | Admin | Удалить комнату |
| GET | `/api/applications` | User/Admin | Свои заявки / все заявки |
| GET | `/api/applications/:id` | User/Admin | Заявка по ID с данными пользователя и заселения |
| POST | `/api/applications` | User/Admin | Создать заявку |
| PATCH | `/api/applications/:id` | User/Admin | Изменить свою заявку; Admin может менять статус |
| DELETE | `/api/applications/:id` | User/Admin | Удалить свою ожидающую заявку; Admin — любую |
| GET | `/api/residences` | User/Admin | Свои заселения / все заселения |
| GET | `/api/residences/:id` | User/Admin | Заселение по ID |
| POST | `/api/residences` | Admin | Оформить заселение по одобренной заявке |
| PATCH | `/api/residences/:id` | Admin | Обновить статус или дату выселения |
| DELETE | `/api/residences/:id` | Admin | Удалить запись о заселении |

## Примеры запросов

Регистрация:

```json
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "password": "Password123"
}
```

Вход:

```json
{
  "email": "ivan@example.com",
  "password": "Password123"
}
```

Создание заявки (с JWT):

```json
{
  "desiredStartDate": "2026-12-01",
  "desiredEndDate": "2027-06-30",
  "comment": "Нужна комната в общежитии"
}
```

Создание комнаты (только Admin):

```json
{
  "number": "301",
  "capacity": 2
}
```

Изменение статуса заявки администратором:

```json
{
  "status": "APPROVED"
}
```

Создание заселения администратором:

```json
{
  "userId": "USER_UUID",
  "roomId": "ROOM_UUID",
  "applicationId": "APPLICATION_UUID",
  "checkInDate": "2026-12-01"
}
```

## HTTP-статусы

- `200` — успешное чтение или изменение.
- `201` — запись создана.
- `400` — некорректные данные.
- `401` — отсутствует или недействителен JWT.
- `403` — недостаточно прав.
- `404` — маршрут или запись не найдены.
- `409` — конфликт уникальности или связанных данных.
- `500` — внутренняя ошибка сервера.

## ER-диаграмма

```mermaid
erDiagram
    USER ||--o{ APPLICATION : creates
    USER ||--o{ RESIDENCE : has
    ROOM ||--o{ RESIDENCE : contains
    APPLICATION ||--o| RESIDENCE : results_in

    USER {
      string id PK
      string name
      string email UK
      string passwordHash
      enum role
    }
    ROOM {
      string id PK
      string number UK
      int capacity
      enum status
    }
    APPLICATION {
      string id PK
      string userId FK
      datetime desiredStartDate
      datetime desiredEndDate
      enum status
    }
    RESIDENCE {
      string id PK
      string userId FK
      string roomId FK
      string applicationId FK,UK
      datetime checkInDate
      datetime checkOutDate
      enum status
    }
```

## Важное замечание

Это учебный REST API. Для реального использования потребуются дополнительные меры безопасности, аудит действий администратора, более строгая проверка пересечения дат и контроль конкурентного распределения мест.
