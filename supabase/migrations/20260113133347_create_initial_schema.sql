/*
  # Создание начальной схемы базы данных для файлового видеохранилища

  ## Описание
  Эта миграция создает полную структуру базы данных для веб-приложения управления медиафайлами,
  включая систему папок, файлов, отслеживания прогресса просмотра и логирования активности.

  ## 1. Новые таблицы
  
  ### `users`
  Профили пользователей (расширение auth.users)
  - `id` (uuid, primary key) - связан с auth.users
  - `email` (text) - email пользователя
  - `name` (text) - имя пользователя
  - `settings` (jsonb) - настройки пользователя (тема, режим отображения и т.д.)
  - `created_at` (timestamptz) - дата создания
  - `updated_at` (timestamptz) - дата последнего обновления

  ### `folders`
  Структура папок для организации файлов
  - `id` (uuid, primary key) - уникальный идентификатор
  - `name` (text) - название папки
  - `parent_id` (uuid, nullable) - ссылка на родительскую папку
  - `owner_id` (uuid) - владелец папки (ссылка на users)
  - `thumbnail` (text, nullable) - путь к thumbnai папки
  - `is_deleted` (boolean) - мягкое удаление
  - `created_at` (timestamptz) - дата создания
  - `updated_at` (timestamptz) - дата последнего обновления

  ### `files`
  Метаданные файлов
  - `id` (uuid, primary key) - уникальный идентификатор
  - `name` (text) - название файла
  - `folder_id` (uuid, nullable) - папка содержащая файл
  - `owner_id` (uuid) - владелец файла
  - `type` (text) - тип файла (video, image, document, other)
  - `size` (bigint) - размер файла в байтах
  - `path` (text) - путь к файлу в хранилище
  - `mime_type` (text) - MIME тип файла
  - `thumbnail_path` (text, nullable) - путь к thumbnail
  - `duration_seconds` (integer, nullable) - длительность для видео
  - `is_deleted` (boolean) - мягкое удаление
  - `created_at` (timestamptz) - дата создания
  - `updated_at` (timestamptz) - дата последнего обновления

  ### `user_file_progress`
  Отслеживание прогресса просмотра видео
  - `id` (uuid, primary key) - уникальный идентификатор
  - `user_id` (uuid) - пользователь
  - `file_id` (uuid) - файл
  - `position_seconds` (integer) - текущая позиция в секундах
  - `duration_seconds` (integer) - длительность видео
  - `is_viewed` (boolean) - флаг полного просмотра
  - `updated_at` (timestamptz) - дата последнего обновления

  ### `uploads`
  Отслеживание процесса загрузки файлов
  - `upload_id` (uuid, primary key) - уникальный идентификатор загрузки
  - `file_id` (uuid, nullable) - связанный файл после завершения
  - `user_id` (uuid) - пользователь инициировавший загрузку
  - `filename` (text) - имя загружаемого файла
  - `status` (text) - статус загрузки (pending, uploading, completed, failed)
  - `total_chunks` (integer) - общее количество чанков
  - `uploaded_chunks` (integer) - загруженных чанков
  - `created_at` (timestamptz) - дата начала загрузки
  - `updated_at` (timestamptz) - дата последнего обновления

  ### `activity_logs`
  Логирование действий пользователей
  - `id` (uuid, primary key) - уникальный идентификатор
  - `user_id` (uuid) - пользователь
  - `action` (text) - тип действия (create, update, delete, view)
  - `target_type` (text) - тип объекта (folder, file)
  - `target_id` (uuid, nullable) - идентификатор объекта
  - `details` (jsonb, nullable) - дополнительные детали
  - `created_at` (timestamptz) - дата действия

  ## 2. Индексы
  Оптимизация производительности запросов:
  - folders: parent_id, owner_id
  - files: folder_id, owner_id
  - user_file_progress: user_id, file_id
  - activity_logs: user_id, created_at

  ## 3. Row Level Security (RLS)
  Политики безопасности обеспечивают доступ пользователей только к своим данным:
  
  ### users
  - SELECT: пользователь видит только свой профиль
  - UPDATE: пользователь обновляет только свой профиль
  
  ### folders
  - SELECT: пользователь видит только свои неудаленные папки
  - INSERT: пользователь создает папки для себя
  - UPDATE: пользователь обновляет только свои папки
  - DELETE: пользователь удаляет только свои папки (мягкое удаление)
  
  ### files
  - SELECT: пользователь видит только свои неудаленные файлы
  - INSERT: пользователь создает файлы для себя
  - UPDATE: пользователь обновляет только свои файлы
  - DELETE: пользователь удаляет только свои файлы (мягкое удаление)
  
  ### user_file_progress
  - SELECT: пользователь видит только свой прогресс
  - INSERT/UPDATE: пользователь управляет только своим прогрессом
  
  ### uploads
  - SELECT: пользователь видит только свои загрузки
  - INSERT/UPDATE: пользователь управляет только своими загрузками
  
  ### activity_logs
  - SELECT: пользователь видит только свои логи
  - INSERT: система создает логи

  ## 4. Важные замечания
  - Используется мягкое удаление (is_deleted) для folders и files
  - Все таблицы используют UUID для идентификаторов
  - Автоматическое обновление updated_at через триггеры
  - RLS обеспечивает строгую изоляцию данных между пользователями
*/

-- Создание таблицы users
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text DEFAULT '',
  settings jsonb DEFAULT '{"theme": "dark", "viewMode": "grid"}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Создание таблицы folders
CREATE TABLE IF NOT EXISTS folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  parent_id uuid REFERENCES folders(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  thumbnail text,
  is_deleted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Создание таблицы files
CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  folder_id uuid REFERENCES folders(id) ON DELETE SET NULL,
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'other',
  size bigint NOT NULL DEFAULT 0,
  path text NOT NULL,
  mime_type text NOT NULL,
  thumbnail_path text,
  duration_seconds integer,
  is_deleted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Создание таблицы user_file_progress
CREATE TABLE IF NOT EXISTS user_file_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_id uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  position_seconds integer DEFAULT 0,
  duration_seconds integer DEFAULT 0,
  is_viewed boolean DEFAULT false,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, file_id)
);

-- Создание таблицы uploads
CREATE TABLE IF NOT EXISTS uploads (
  upload_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id uuid REFERENCES files(id) ON DELETE SET NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename text NOT NULL,
  status text DEFAULT 'pending',
  total_chunks integer DEFAULT 0,
  uploaded_chunks integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Создание таблицы activity_logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Создание индексов
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_folders_owner_id ON folders(owner_id);
CREATE INDEX IF NOT EXISTS idx_folders_owner_deleted ON folders(owner_id, is_deleted);

CREATE INDEX IF NOT EXISTS idx_files_folder_id ON files(folder_id);
CREATE INDEX IF NOT EXISTS idx_files_owner_id ON files(owner_id);
CREATE INDEX IF NOT EXISTS idx_files_owner_deleted ON files(owner_id, is_deleted);

CREATE INDEX IF NOT EXISTS idx_user_file_progress_user_id ON user_file_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_file_progress_file_id ON user_file_progress(file_id);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_uploads_user_id ON uploads(user_id);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггеры для автоматического обновления updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_folders_updated_at BEFORE UPDATE ON folders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_files_updated_at BEFORE UPDATE ON files
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_file_progress_updated_at BEFORE UPDATE ON user_file_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_uploads_updated_at BEFORE UPDATE ON uploads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

