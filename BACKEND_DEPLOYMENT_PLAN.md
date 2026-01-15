# План развертывания Backend на VPS

## Архитектура системы

```
┌─────────────┐      HTTPS      ┌──────────────┐      API       ┌──────────────┐
│   Netlify   │ ◄──────────────► │  VPS Server  │ ◄────────────► │   Supabase   │
│  (Frontend) │                  │  (Backend)   │                │  (Database)  │
└─────────────┘                  └──────────────┘                └──────────────┘
                                        │
                                        ▼
                                 ┌──────────────┐
                                 │    Storage   │
                                 │  (S3/Local)  │
                                 └──────────────┘
```

---

## Пункт 1: Настройка VPS сервера и окружения

### 1.1 Подготовка сервера

**Действия:**
- Выбор VPS провайдера (DigitalOcean, Hetzner, или другой)
- Минимальные требования: 2 CPU, 4GB RAM, 50GB SSD
- OS: Ubuntu 22.04 LTS (рекомендуется)
- Настройка SSH доступа с ключами (отключить password authentication)
- Настройка firewall (UFW): открыть порты 22 (SSH), 80 (HTTP), 443 (HTTPS), 3000 (API)

**Команды:**
```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка необходимых пакетов
sudo apt install -y curl git nginx certbot python3-certbot-nginx

# Настройка firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
sudo ufw enable

# Создание пользователя для приложения
sudo adduser --system --group --home /opt/app appuser
```

### 1.2 Установка Node.js и npm

**Действия:**
```bash
# Установка Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Проверка версий
node --version  # v20.x.x
npm --version   # v10.x.x

# Установка PM2 для управления процессами
sudo npm install -g pm2
```

### 1.3 Настройка переменных окружения

**Создать файл:** `/opt/app/.env`

```env
# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Supabase Configuration
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
SUPABASE_ANON_KEY=your_supabase_anon_key

# CORS Configuration
CORS_ORIGIN=https://your-frontend.netlify.app

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# File Upload Configuration
UPLOAD_DIR=/opt/app/uploads
MAX_FILE_SIZE=5368709120  # 5GB в байтах
CHUNK_SIZE=5242880        # 5MB в байтах

# Storage Configuration (Local или S3)
STORAGE_TYPE=local        # или 's3'
# S3_BUCKET=your-bucket
# S3_REGION=your-region
# S3_ACCESS_KEY=your-access-key
# S3_SECRET_KEY=your-secret-key

# Logging
LOG_LEVEL=info
LOG_DIR=/opt/app/logs
```

---

## Пункт 2: Разработка Backend API (Node.js + Express)

### 2.1 Инициализация проекта

**Структура проекта:**
```
backend/
├── src/
│   ├── index.js              # Точка входа
│   ├── config/
│   │   ├── supabase.js       # Supabase клиент
│   │   ├── cors.js           # CORS конфигурация
│   │   └── storage.js        # Storage конфигурация
│   ├── middleware/
│   │   ├── auth.js           # JWT аутентификация
│   │   ├── errorHandler.js   # Обработка ошибок
│   │   ├── validation.js     # Валидация запросов
│   │   └── upload.js         # Multer для загрузки файлов
│   ├── routes/
│   │   ├── folders.js        # Маршруты для папок
│   │   ├── files.js          # Маршруты для файлов
│   │   ├── uploads.js        # Маршруты для загрузки
│   │   ├── videos.js         # Маршруты для видео
│   │   └── users.js          # Маршруты для пользователей
│   ├── controllers/
│   │   ├── foldersController.js
│   │   ├── filesController.js
│   │   ├── uploadsController.js
│   │   ├── videosController.js
│   │   └── usersController.js
│   ├── services/
│   │   ├── storageService.js # Работа с хранилищем
│   │   ├── videoService.js   # Обработка видео
│   │   └── authService.js    # Работа с аутентификацией
│   └── utils/
│       ├── logger.js         # Winston логирование
│       ├── validators.js     # Функции валидации
│       └── helpers.js        # Вспомогательные функции
├── package.json
├── .env
└── ecosystem.config.js       # PM2 конфигурация
```

### 2.2 Установка зависимостей

**package.json:**
```json
{
  "name": "media-storage-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "@supabase/supabase-js": "^2.39.0",
    "multer": "^1.4.5-lts.1",
    "dotenv": "^16.3.1",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "joi": "^17.11.0",
    "winston": "^3.11.0",
    "uuid": "^9.0.1",
    "fs-extra": "^11.2.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

### 2.3 Основные API эндпоинты (согласно API_SPECIFICATION.md)

**Реализовать:**

1. **Folders API** (`/api/folders`)
   - GET `/` - получение списка папок
   - GET `/:id` - получение папки по ID
   - POST `/` - создание папки
   - PATCH `/:id` - обновление папки
   - DELETE `/:id` - удаление папки
   - POST `/bulk-delete` - массовое удаление

2. **Files API** (`/api/files`)
   - GET `/` - получение списка файлов
   - GET `/:id` - получение файла по ID
   - PATCH `/:id` - обновление файла
   - DELETE `/:id` - удаление файла
   - GET `/:id/download` - получение URL для скачивания
   - GET `/:id/stream` - получение URL для стриминга

3. **Uploads API** (`/api/uploads`)
   - POST `/init` - инициализация загрузки
   - PUT `/:uploadId/chunk` - загрузка chunk
   - POST `/:uploadId/complete` - завершение загрузки

4. **Videos API** (`/api/videos`)
   - GET `/:fileId/progress` - получение прогресса
   - POST `/:fileId/progress` - обновление прогресса
   - POST `/:fileId/complete` - отметка как просмотренное
   - GET `/unfinished` - незавершенные видео

5. **Users API** (`/api/users`)
   - GET `/me` - получение профиля
   - PATCH `/me` - обновление профиля
   - PATCH `/me/settings` - обновление настроек

---

## Пункт 3: Интеграция с Supabase и хранилищем файлов

### 3.1 Настройка Supabase клиента

**Файл:** `src/config/supabase.js`

```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase credentials');
}

// Клиент с service role для backend операций
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Функция для проверки JWT токена пользователя
export async function verifyUserToken(token) {
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error) throw error;
  return user;
}
```

### 3.2 Настройка хранилища файлов

**Два варианта:**

#### Вариант A: Локальное хранилище на VPS

**Файл:** `src/config/storage.js`

```javascript
import fs from 'fs-extra';
import path from 'path';

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/opt/app/uploads';

// Создание структуры папок
await fs.ensureDir(path.join(UPLOAD_DIR, 'temp'));
await fs.ensureDir(path.join(UPLOAD_DIR, 'media'));
await fs.ensureDir(path.join(UPLOAD_DIR, 'thumbnails'));

export const storageService = {
  async saveFile(buffer, filename, folder = 'media') {
    const filePath = path.join(UPLOAD_DIR, folder, filename);
    await fs.writeFile(filePath, buffer);
    return filePath;
  },

  async getFile(filename, folder = 'media') {
    const filePath = path.join(UPLOAD_DIR, folder, filename);
    return await fs.readFile(filePath);
  },

  async deleteFile(filename, folder = 'media') {
    const filePath = path.join(UPLOAD_DIR, folder, filename);
    await fs.remove(filePath);
  }
};
```

#### Вариант B: Supabase Storage

**Использовать Supabase Storage для файлов:**

```javascript
// Создать bucket 'media' в Supabase Storage
// Настроить RLS policies для bucket

export const storageService = {
  async uploadFile(buffer, filename, bucket = 'media') {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filename, buffer);
    if (error) throw error;
    return data;
  },

  getPublicUrl(filename, bucket = 'media') {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filename);
    return data.publicUrl;
  }
};
```

### 3.3 Chunked Upload Implementation

**Файл:** `src/controllers/uploadsController.js`

```javascript
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs-extra';

const tempDir = path.join(process.env.UPLOAD_DIR, 'temp');
const uploads = new Map(); // В продакшене использовать Redis

export const uploadsController = {
  async initUpload(req, res) {
    const { filename, size, mime_type, folder_id, total_chunks } = req.body;
    const user = req.user; // из auth middleware

    const uploadId = uuidv4();
    const uploadDir = path.join(tempDir, uploadId);
    await fs.ensureDir(uploadDir);

    uploads.set(uploadId, {
      filename,
      size,
      mime_type,
      folder_id,
      total_chunks,
      uploaded_chunks: 0,
      user_id: user.id,
      created_at: new Date(),
    });

    // Создать запись в БД
    const { data, error } = await supabase
      .from('uploads')
      .insert({
        upload_id: uploadId,
        user_id: user.id,
        filename,
        status: 'uploading',
        total_chunks,
      })
      .select()
      .single();

    res.json({
      upload_id: uploadId,
      chunk_size: parseInt(process.env.CHUNK_SIZE),
    });
  },

  async uploadChunk(req, res) {
    const { uploadId } = req.params;
    const { chunk_index } = req.body;
    const chunk = req.file; // из multer middleware

    const uploadInfo = uploads.get(uploadId);
    if (!uploadInfo) {
      return res.status(404).json({ message: 'Upload not found' });
    }

    const uploadDir = path.join(tempDir, uploadId);
    const chunkPath = path.join(uploadDir, `chunk_${chunk_index}`);
    await fs.move(chunk.path, chunkPath);

    uploadInfo.uploaded_chunks++;

    res.status(200).json({ message: 'Chunk uploaded' });
  },

  async completeUpload(req, res) {
    const { uploadId } = req.params;

    const uploadInfo = uploads.get(uploadId);
    if (!uploadInfo) {
      return res.status(404).json({ message: 'Upload not found' });
    }

    // Объединить все chunks
    const uploadDir = path.join(tempDir, uploadId);
    const finalPath = path.join(
      process.env.UPLOAD_DIR,
      'media',
      `${uuidv4()}_${uploadInfo.filename}`
    );

    const writeStream = fs.createWriteStream(finalPath);

    for (let i = 0; i < uploadInfo.total_chunks; i++) {
      const chunkPath = path.join(uploadDir, `chunk_${i}`);
      const chunkBuffer = await fs.readFile(chunkPath);
      writeStream.write(chunkBuffer);
    }

    writeStream.end();

    // Удалить временные файлы
    await fs.remove(uploadDir);

    // Создать запись о файле в БД
    const { data: file, error } = await supabase
      .from('files')
      .insert({
        name: uploadInfo.filename,
        folder_id: uploadInfo.folder_id,
        owner_id: uploadInfo.user_id,
        type: getFileType(uploadInfo.mime_type),
        size: uploadInfo.size,
        path: finalPath,
        mime_type: uploadInfo.mime_type,
      })
      .select()
      .single();

    uploads.delete(uploadId);

    res.json(file);
  }
};
```

---

## Пункт 4: Безопасность и производительность

### 4.1 JWT Authentication Middleware

**Файл:** `src/middleware/auth.js`

```javascript
import { verifyUserToken } from '../config/supabase.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];
    const user = await verifyUserToken(token);

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed' });
  }
}
```

### 4.2 CORS Configuration

**Файл:** `src/config/cors.js`

```javascript
export const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'https://your-frontend.netlify.app',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Client-Info',
    'Apikey',
    'Range',
  ],
  exposedHeaders: ['Content-Range', 'Content-Length', 'Accept-Ranges'],
  credentials: true,
  maxAge: 86400, // 24 hours
};
```

### 4.3 Rate Limiting

**Файл:** `src/middleware/rateLimit.js`

```javascript
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 час
  max: 50, // максимум 50 загрузок в час
  message: 'Too many uploads, please try again later',
});
```

### 4.4 Security Headers (Helmet)

**Файл:** `src/index.js` (фрагмент)

```javascript
import helmet from 'helmet';

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // для медиа файлов
}));
```

### 4.5 Input Validation

**Файл:** `src/middleware/validation.js`

```javascript
import Joi from 'joi';

export const validateCreateFolder = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(255).required(),
    parent_id: Joi.string().uuid().allow(null).optional(),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  next();
};

// Аналогично для других эндпоинтов
```

### 4.6 Logging

**Файл:** `src/utils/logger.js`

```javascript
import winston from 'winston';
import path from 'path';

const logDir = process.env.LOG_DIR || '/opt/app/logs';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
    }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

---

## Пункт 5: Деплой и настройка production окружения

### 5.1 Настройка Nginx как Reverse Proxy

**Файл:** `/etc/nginx/sites-available/api.your-domain.com`

```nginx
upstream backend {
    server 127.0.0.1:3000;
    keepalive 64;
}

server {
    listen 80;
    listen [::]:80;
    server_name api.your-domain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.your-domain.com;

    # SSL certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/api.your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Client max body size (для загрузки файлов)
    client_max_body_size 5G;

    # Proxy settings
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts для больших файлов
        proxy_connect_timeout 600;
        proxy_send_timeout 600;
        proxy_read_timeout 600;
        send_timeout 600;
    }

    # Статические файлы (если используется локальное хранилище)
    location /media/ {
        alias /opt/app/uploads/media/;
        add_header Cache-Control "public, max-age=31536000";
        add_header Access-Control-Allow-Origin *;
    }

    # Health check
    location /health {
        proxy_pass http://backend;
        access_log off;
    }
}
```

**Активация конфигурации:**
```bash
sudo ln -s /etc/nginx/sites-available/api.your-domain.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5.2 SSL сертификат с Let's Encrypt

```bash
# Установка SSL сертификата
sudo certbot --nginx -d api.your-domain.com

# Автоматическое обновление (проверка)
sudo certbot renew --dry-run
```

### 5.3 PM2 Configuration и Deploy

**Файл:** `ecosystem.config.js`

```javascript
module.exports = {
  apps: [{
    name: 'media-storage-api',
    script: './src/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
    },
    error_file: '/opt/app/logs/pm2-error.log',
    out_file: '/opt/app/logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    max_memory_restart: '1G',
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'uploads'],
  }],
};
```

**Команды для деплоя:**

```bash
# Клонирование репозитория
cd /opt/app
sudo git clone https://github.com/your-repo/backend.git .
sudo chown -R appuser:appuser /opt/app

# Установка зависимостей
sudo -u appuser npm install --production

# Создание необходимых директорий
sudo -u appuser mkdir -p /opt/app/uploads/{temp,media,thumbnails}
sudo -u appuser mkdir -p /opt/app/logs

# Запуск через PM2
sudo -u appuser pm2 start ecosystem.config.js

# Настройка автозапуска
sudo -u appuser pm2 startup
sudo -u appuser pm2 save

# Просмотр статуса
sudo -u appuser pm2 status
sudo -u appuser pm2 logs
```

### 5.4 Мониторинг и обслуживание

**Мониторинг процессов:**
```bash
# Статус PM2
pm2 status

# Логи в реальном времени
pm2 logs

# Мониторинг ресурсов
pm2 monit

# Перезапуск при изменениях
pm2 restart media-storage-api
```

**Backup стратегия:**
```bash
# Создать cron job для бэкапа файлов
sudo crontab -e

# Добавить:
# Ежедневный backup в 2:00 AM
0 2 * * * tar -czf /backup/uploads-$(date +\%Y\%m\%d).tar.gz /opt/app/uploads
# Удаление старых бэкапов (>30 дней)
0 3 * * * find /backup -name "uploads-*.tar.gz" -mtime +30 -delete
```

### 5.5 Обновление приложения (CI/CD)

**GitHub Actions пример** (`.github/workflows/deploy.yml`):

```yaml
name: Deploy to VPS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.VPS_HOST }}
          username: appuser
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/app
            git pull origin main
            npm install --production
            pm2 restart media-storage-api
```

---

## Итоговый чеклист готовности к production

### Инфраструктура
- [ ] VPS сервер настроен и защищен
- [ ] Firewall настроен правильно
- [ ] SSH доступ только по ключам
- [ ] Nginx установлен и настроен
- [ ] SSL сертификат установлен
- [ ] DNS записи настроены

### Backend приложение
- [ ] Все API эндпоинты реализованы согласно спецификации
- [ ] Аутентификация через JWT работает
- [ ] Chunked upload реализован
- [ ] Range requests поддерживаются для видео
- [ ] Валидация всех входных данных
- [ ] Обработка ошибок централизована

### Интеграция
- [ ] Подключение к Supabase работает
- [ ] RLS policies протестированы
- [ ] Хранилище файлов настроено
- [ ] CORS настроен для Netlify frontend

### Безопасность
- [ ] Rate limiting настроен
- [ ] Security headers добавлены
- [ ] Input validation реализована
- [ ] Secrets не хардкодятся в коде
- [ ] Логирование всех важных событий

### Производительность
- [ ] PM2 cluster mode включен
- [ ] Nginx кеширование настроено
- [ ] Логи ротируются
- [ ] Мониторинг настроен

### Обслуживание
- [ ] Backup стратегия реализована
- [ ] CI/CD pipeline настроен
- [ ] Документация актуальна
- [ ] Health check endpoint работает

---

## Полезные команды для отладки

```bash
# Проверка логов Nginx
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Проверка логов приложения
pm2 logs media-storage-api --lines 100

# Проверка использования диска
df -h
du -sh /opt/app/uploads/*

# Проверка портов
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :443

# Тест API
curl -I https://api.your-domain.com/health

# Перезапуск сервисов
sudo systemctl restart nginx
pm2 restart media-storage-api
```

---

## Оценка времени реализации

1. **Пункт 1** (Настройка VPS): **2-4 часа**
2. **Пункт 2** (Разработка API): **3-5 дней**
3. **Пункт 3** (Интеграция): **2-3 дня**
4. **Пункт 4** (Безопасность): **1-2 дня**
5. **Пункт 5** (Деплой): **4-6 часов**

**Итого:** Примерно **7-10 рабочих дней** для полной реализации и тестирования.

---

## Примечания

- Все пароли, ключи и токены должны храниться в переменных окружения
- Регулярно обновляйте зависимости и систему
- Настройте мониторинг (можно использовать PM2 Plus, DataDog, или другие)
- Рассмотрите использование Docker для упрощения деплоя
- Для production рекомендуется использовать load balancer (nginx) перед несколькими VPS
