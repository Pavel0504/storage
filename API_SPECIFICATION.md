# API Specification для Backend

Этот документ описывает все API эндпоинты, которые ожидает frontend приложение.

## Базовый URL

```
http://your-server:port/api
```

Настраивается через переменную окружения `VITE_API_BASE_URL`.

## Аутентификация

Все защищенные эндпоинты требуют JWT токен в заголовке:

```
Authorization: Bearer {token}
```

Токен получается через Supabase Auth и автоматически добавляется через `apiClient`.

---

## Folders API

### GET /folders

Получить список папок с фильтрацией.

**Query Parameters:**
- `parent_id` (string | "null") - ID родительской папки или "null" для корневых
- `search` (string, optional) - поиск по названию
- `dateFrom` (string, optional) - фильтр от даты (ISO 8601)
- `dateTo` (string, optional) - фильтр до даты (ISO 8601)

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "name": "Folder Name",
    "parent_id": "uuid" | null,
    "owner_id": "uuid",
    "thumbnail": "url" | null,
    "is_deleted": false,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

### GET /folders/:id

Получить одну папку по ID.

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "name": "Folder Name",
  "parent_id": "uuid" | null,
  "owner_id": "uuid",
  "thumbnail": "url" | null,
  "is_deleted": false,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### POST /folders

Создать новую папку.

**Body:**
```json
{
  "name": "New Folder",
  "parent_id": "uuid" | null
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "name": "New Folder",
  "parent_id": "uuid" | null,
  "owner_id": "uuid",
  "thumbnail": null,
  "is_deleted": false,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### PATCH /folders/:id

Обновить папку.

**Body:**
```json
{
  "name": "Updated Name",
  "parent_id": "uuid" | null,
  "thumbnail": "url" | null
}
```

**Response:** `200 OK` - возвращает обновленную папку

### PATCH /folders/:id/move

Переместить папку в другую папку.

**Body:**
```json
{
  "parent_id": "uuid" | null
}
```

**Response:** `200 OK` - возвращает обновленную папку

### DELETE /folders/:id

Удалить папку (мягкое удаление).

**Response:** `204 No Content`

### POST /folders/bulk-delete

Массовое удаление папок.

**Body:**
```json
{
  "ids": ["uuid1", "uuid2", "uuid3"]
}
```

**Response:** `204 No Content`

---

## Files API

### GET /files

Получить список файлов с фильтрацией.

**Query Parameters:**
- `folder_id` (string | "null") - ID папки или "null" для корневых файлов
- `search` (string, optional) - поиск по названию
- `dateFrom` (string, optional) - фильтр от даты (ISO 8601)
- `dateTo` (string, optional) - фильтр до даты (ISO 8601)

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "name": "file.mp4",
    "folder_id": "uuid" | null,
    "owner_id": "uuid",
    "type": "video" | "image" | "document" | "other",
    "size": 1024000,
    "path": "/storage/path/file.mp4",
    "mime_type": "video/mp4",
    "thumbnail_path": "/storage/path/thumb.jpg" | null,
    "duration_seconds": 120 | null,
    "is_deleted": false,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

### GET /files/:id

Получить один файл по ID.

**Response:** `200 OK` - возвращает файл

### PATCH /files/:id

Обновить файл.

**Body:**
```json
{
  "name": "new-name.mp4",
  "folder_id": "uuid" | null
}
```

**Response:** `200 OK` - возвращает обновленный файл

### PATCH /files/:id/move

Переместить файл в другую папку.

**Body:**
```json
{
  "folder_id": "uuid" | null
}
```

**Response:** `200 OK` - возвращает обновленный файл

### DELETE /files/:id

Удалить файл (мягкое удаление).

**Response:** `204 No Content`

### POST /files/bulk-delete

Массовое удаление файлов.

**Body:**
```json
{
  "ids": ["uuid1", "uuid2", "uuid3"]
}
```

**Response:** `204 No Content`

### GET /files/:id/download

Получить URL для скачивания файла.

**Response:** `200 OK`
```json
{
  "url": "https://storage.example.com/signed-url"
}
```

### GET /files/:id/stream

Получить URL для потоковой передачи файла.

**Response:** `200 OK`
```json
{
  "url": "https://storage.example.com/stream-url"
}
```

---

## Uploads API

### POST /uploads/init

Инициализировать загрузку файла.

**Body:**
```json
{
  "filename": "video.mp4",
  "size": 104857600,
  "mime_type": "video/mp4",
  "folder_id": "uuid" | null,
  "total_chunks": 20
}
```

**Response:** `200 OK`
```json
{
  "upload_id": "uuid",
  "chunk_size": 5242880
}
```

### PUT /uploads/:uploadId/chunk

Загрузить chunk файла.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `chunk` (file) - binary данные chunk
- `chunk_index` (number) - индекс chunk (начиная с 0)

**Response:** `200 OK`

### POST /uploads/:uploadId/complete

Завершить загрузку файла.

**Body:**
```json
{
  "upload_id": "uuid"
}
```

**Response:** `200 OK` - возвращает созданный файл
```json
{
  "id": "uuid",
  "name": "video.mp4",
  "folder_id": "uuid" | null,
  "owner_id": "uuid",
  "type": "video",
  "size": 104857600,
  "path": "/storage/path/video.mp4",
  "mime_type": "video/mp4",
  "thumbnail_path": null,
  "duration_seconds": null,
  "is_deleted": false,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

---

## Videos API

### GET /videos/:fileId/progress

Получить прогресс просмотра видео.

**Response:** `200 OK` или `404 Not Found`
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "file_id": "uuid",
  "position_seconds": 45,
  "duration_seconds": 120,
  "is_viewed": false,
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### POST /videos/:fileId/progress

Обновить позицию просмотра видео.

**Body:**
```json
{
  "position_seconds": 45,
  "duration_seconds": 120
}
```

**Response:** `200 OK` - возвращает обновленный прогресс

### POST /videos/:fileId/complete

Отметить видео как просмотренное.

**Response:** `200 OK` - возвращает обновленный прогресс с `is_viewed: true`

### GET /videos/unfinished

Получить незавершенные видео.

**Query Parameters:**
- `limit` (number, default: 10) - максимальное количество

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "file_id": "uuid",
    "position_seconds": 45,
    "duration_seconds": 120,
    "is_viewed": false,
    "updated_at": "2024-01-01T00:00:00Z",
    "file": {
      "id": "uuid",
      "name": "video.mp4",
      "type": "video",
      "size": 1024000,
      "thumbnail_path": "/path/thumb.jpg"
    }
  }
]
```

### DELETE /videos/:fileId/progress

Сбросить прогресс видео.

**Response:** `204 No Content`

### GET /videos/:fileId/stream

Получить URL для стриминга видео.

**Response:** `200 OK`
```json
{
  "url": "https://storage.example.com/stream-url"
}
```

---

## Users API

### GET /users/me

Получить профиль текущего пользователя.

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "User Name",
  "settings": {
    "theme": "dark" | "light" | "auto",
    "viewMode": "grid" | "list"
  },
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### PATCH /users/me

Обновить профиль пользователя.

**Body:**
```json
{
  "name": "New Name"
}
```

**Response:** `200 OK` - возвращает обновленного пользователя

### PATCH /users/me/settings

Обновить настройки пользователя.

**Body:**
```json
{
  "settings": {
    "theme": "dark",
    "viewMode": "list"
  }
}
```

**Response:** `200 OK` - возвращает обновленного пользователя

### GET /users/me/statistics

Получить статистику пользователя.

**Response:** `200 OK`
```json
{
  "totalFolders": 10,
  "totalFiles": 50,
  "totalSize": 1073741824,
  "videoCount": 20,
  "imageCount": 15,
  "documentCount": 15
}
```

---

## Обработка ошибок

Все ошибки должны возвращаться в формате:

```json
{
  "message": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

Стандартные коды ошибок:
- `401 Unauthorized` - отсутствует или невалидный токен
- `403 Forbidden` - нет прав доступа
- `404 Not Found` - ресурс не найден
- `400 Bad Request` - невалидные данные
- `409 Conflict` - конфликт данных
- `500 Internal Server Error` - внутренняя ошибка сервера

---

## Безопасность

1. Все эндпоинты должны проверять JWT токен
2. Пользователь может получить доступ только к своим данным (проверка `owner_id`)
3. Backend должен использовать Row Level Security для дополнительной защиты
4. Файлы должны быть доступны только через подписанные URLs с ограниченным временем жизни
5. Валидация всех входных данных на стороне сервера
6. Rate limiting для предотвращения злоупотреблений

---

## CORS

Backend должен настроить CORS для разрешения запросов от frontend:

```
Access-Control-Allow-Origin: https://your-frontend-domain.com
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 86400
```

---

## Range Requests для видео

Эндпоинт `/videos/:fileId/stream` должен поддерживать Range requests для обеспечения:
- Seek в видео плеере
- Потоковой передачи больших файлов
- Эффективного использования bandwidth

Backend должен:
1. Проверять заголовок `Range: bytes=start-end`
2. Возвращать `206 Partial Content` с соответствующим контентом
3. Добавлять заголовки `Content-Range`, `Content-Length`, `Accept-Ranges`
