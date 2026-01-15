import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE) || 5242880;
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 5368709120;

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

fs.mkdirSync(path.join(UPLOAD_DIR, 'temp'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'media'), { recursive: true });
fs.mkdirSync(path.join(UPLOAD_DIR, 'thumbnails'), { recursive: true });

const app = express();

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Client-Info', 'Apikey', 'Range'],
  exposedHeaders: ['Content-Range', 'Content-Length', 'Accept-Ranges'],
  credentials: true,
  maxAge: 86400,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: { message: 'Too many uploads, please try again later' },
});

app.use('/api', apiLimiter);

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ message: 'Authentication failed' });
  }
};

const upload = multer({
  dest: path.join(UPLOAD_DIR, 'temp'),
  limits: { fileSize: CHUNK_SIZE },
});

const uploads = new Map();

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/folders', verifyToken, async (req, res) => {
  try {
    const { parent_id, search, dateFrom, dateTo } = req.query;

    let query = supabase
      .from('folders')
      .select('*')
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false);

    if (parent_id === 'null') {
      query = query.is('parent_id', null);
    } else if (parent_id) {
      query = query.eq('parent_id', parent_id);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (dateFrom) {
      query = query.gte('created_at', dateFrom);
    }

    if (dateTo) {
      query = query.lte('created_at', dateTo);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Get folders error:', error);
    res.status(500).json({ message: error.message || 'Failed to get folders' });
  }
});

app.get('/api/folders/:id', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Get folder error:', error);
    res.status(500).json({ message: error.message || 'Failed to get folder' });
  }
});

app.post('/api/folders', verifyToken, async (req, res) => {
  try {
    const { name, parent_id } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Folder name is required' });
    }

    const { data, error } = await supabase
      .from('folders')
      .insert({
        name: name.trim(),
        parent_id: parent_id || null,
        owner_id: req.user.id,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ message: error.message || 'Failed to create folder' });
  }
});

app.patch('/api/folders/:id', verifyToken, async (req, res) => {
  try {
    const { name, parent_id, thumbnail } = req.body;
    const updates = { updated_at: new Date().toISOString() };

    if (name !== undefined) updates.name = name.trim();
    if (parent_id !== undefined) updates.parent_id = parent_id;
    if (thumbnail !== undefined) updates.thumbnail = thumbnail;

    const { data, error } = await supabase
      .from('folders')
      .update(updates)
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Update folder error:', error);
    res.status(500).json({ message: error.message || 'Failed to update folder' });
  }
});

app.patch('/api/folders/:id/move', verifyToken, async (req, res) => {
  try {
    const { parent_id } = req.body;

    const { data, error } = await supabase
      .from('folders')
      .update({
        parent_id: parent_id || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Move folder error:', error);
    res.status(500).json({ message: error.message || 'Failed to move folder' });
  }
});

app.delete('/api/folders/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('folders')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete folder' });
  }
});

app.post('/api/folders/bulk-delete', verifyToken, async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Invalid ids array' });
    }

    const { error } = await supabase
      .from('folders')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .in('id', ids)
      .eq('owner_id', req.user.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Bulk delete folders error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete folders' });
  }
});

app.get('/api/files', verifyToken, async (req, res) => {
  try {
    const { folder_id, search, dateFrom, dateTo } = req.query;

    let query = supabase
      .from('files')
      .select('*')
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false);

    if (folder_id === 'null') {
      query = query.is('folder_id', null);
    } else if (folder_id) {
      query = query.eq('folder_id', folder_id);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (dateFrom) {
      query = query.gte('created_at', dateFrom);
    }

    if (dateTo) {
      query = query.lte('created_at', dateTo);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: error.message || 'Failed to get files' });
  }
});

app.get('/api/files/:id', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ message: error.message || 'Failed to get file' });
  }
});

app.patch('/api/files/:id', verifyToken, async (req, res) => {
  try {
    const { name, folder_id } = req.body;
    const updates = { updated_at: new Date().toISOString() };

    if (name !== undefined) updates.name = name.trim();
    if (folder_id !== undefined) updates.folder_id = folder_id;

    const { data, error } = await supabase
      .from('files')
      .update(updates)
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({ message: error.message || 'Failed to update file' });
  }
});

app.patch('/api/files/:id/move', verifyToken, async (req, res) => {
  try {
    const { folder_id } = req.body;

    const { data, error } = await supabase
      .from('files')
      .update({
        folder_id: folder_id || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Move file error:', error);
    res.status(500).json({ message: error.message || 'Failed to move file' });
  }
});

app.delete('/api/files/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('files')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete file' });
  }
});

app.post('/api/files/bulk-delete', verifyToken, async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Invalid ids array' });
    }

    const { error } = await supabase
      .from('files')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .in('id', ids)
      .eq('owner_id', req.user.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Bulk delete files error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete files' });
  }
});

app.get('/api/files/:id/download', verifyToken, async (req, res) => {
  try {
    const { data: file, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const filePath = path.join(UPLOAD_DIR, file.path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on disk' });
    }

    const url = `${req.protocol}://${req.get('host')}/api/media/${path.basename(file.path)}`;
    res.json({ url });
  } catch (error) {
    console.error('Get download url error:', error);
    res.status(500).json({ message: error.message || 'Failed to get download url' });
  }
});

app.get('/api/files/:id/stream', verifyToken, async (req, res) => {
  try {
    const { data: file, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const url = `${req.protocol}://${req.get('host')}/api/media/${path.basename(file.path)}`;
    res.json({ url });
  } catch (error) {
    console.error('Get stream url error:', error);
    res.status(500).json({ message: error.message || 'Failed to get stream url' });
  }
});

app.get('/api/media/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(UPLOAD_DIR, 'media', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
      });

      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
      });

      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error('Stream media error:', error);
    res.status(500).json({ message: error.message || 'Failed to stream media' });
  }
});

app.post('/api/uploads/init', verifyToken, uploadLimiter, async (req, res) => {
  try {
    const { filename, size, mime_type, folder_id, total_chunks } = req.body;

    if (!filename || !size || !mime_type || !total_chunks) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (size > MAX_FILE_SIZE) {
      return res.status(400).json({ message: 'File size exceeds maximum allowed size' });
    }

    const uploadId = uuidv4();
    const uploadDir = path.join(UPLOAD_DIR, 'temp', uploadId);
    fs.mkdirSync(uploadDir, { recursive: true });

    uploads.set(uploadId, {
      filename,
      size,
      mime_type,
      folder_id: folder_id || null,
      total_chunks,
      uploaded_chunks: 0,
      user_id: req.user.id,
      created_at: new Date(),
    });

    const { error } = await supabase
      .from('uploads')
      .insert({
        upload_id: uploadId,
        user_id: req.user.id,
        filename,
        status: 'uploading',
        total_chunks,
        uploaded_chunks: 0,
      });

    if (error) {
      console.error('Insert upload record error:', error);
    }

    res.json({
      upload_id: uploadId,
      chunk_size: CHUNK_SIZE,
    });
  } catch (error) {
    console.error('Init upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to initialize upload' });
  }
});

app.put('/api/uploads/:uploadId/chunk', verifyToken, upload.single('chunk'), async (req, res) => {
  try {
    const { uploadId } = req.params;
    const { chunk_index } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No chunk uploaded' });
    }

    const uploadInfo = uploads.get(uploadId);
    if (!uploadInfo) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Upload not found' });
    }

    if (uploadInfo.user_id !== req.user.id) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ message: 'Forbidden' });
    }

    const uploadDir = path.join(UPLOAD_DIR, 'temp', uploadId);
    const chunkPath = path.join(uploadDir, `chunk_${chunk_index}`);

    fs.renameSync(req.file.path, chunkPath);

    uploadInfo.uploaded_chunks++;

    await supabase
      .from('uploads')
      .update({ uploaded_chunks: uploadInfo.uploaded_chunks })
      .eq('upload_id', uploadId);

    res.json({ message: 'Chunk uploaded successfully' });
  } catch (error) {
    console.error('Upload chunk error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload chunk' });
  }
});

app.post('/api/uploads/:uploadId/complete', verifyToken, async (req, res) => {
  try {
    const { uploadId } = req.params;

    const uploadInfo = uploads.get(uploadId);
    if (!uploadInfo) {
      return res.status(404).json({ message: 'Upload not found' });
    }

    if (uploadInfo.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const uploadDir = path.join(UPLOAD_DIR, 'temp', uploadId);
    const finalFilename = `${uuidv4()}_${uploadInfo.filename}`;
    const finalPath = path.join(UPLOAD_DIR, 'media', finalFilename);
    const writeStream = fs.createWriteStream(finalPath);

    for (let i = 0; i < uploadInfo.total_chunks; i++) {
      const chunkPath = path.join(uploadDir, `chunk_${i}`);
      if (!fs.existsSync(chunkPath)) {
        throw new Error(`Missing chunk ${i}`);
      }
      const chunkBuffer = fs.readFileSync(chunkPath);
      writeStream.write(chunkBuffer);
    }

    writeStream.end();

    await new Promise((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    fs.rmSync(uploadDir, { recursive: true, force: true });

    const fileType = uploadInfo.mime_type.startsWith('video/') ? 'video'
      : uploadInfo.mime_type.startsWith('image/') ? 'image'
      : uploadInfo.mime_type.includes('pdf') || uploadInfo.mime_type.includes('document') ? 'document'
      : 'other';

    const { data: file, error } = await supabase
      .from('files')
      .insert({
        name: uploadInfo.filename,
        folder_id: uploadInfo.folder_id,
        owner_id: req.user.id,
        type: fileType,
        size: uploadInfo.size,
        path: `media/${finalFilename}`,
        mime_type: uploadInfo.mime_type,
      })
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('uploads')
      .update({
        status: 'completed',
        file_id: file.id,
      })
      .eq('upload_id', uploadId);

    uploads.delete(uploadId);

    res.json(file);
  } catch (error) {
    console.error('Complete upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to complete upload' });
  }
});

app.get('/api/videos/:fileId/progress', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('user_file_progress')
      .select('*')
      .eq('file_id', req.params.fileId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: 'Progress not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Get video progress error:', error);
    res.status(500).json({ message: error.message || 'Failed to get progress' });
  }
});

app.post('/api/videos/:fileId/progress', verifyToken, async (req, res) => {
  try {
    const { position_seconds, duration_seconds } = req.body;

    if (position_seconds === undefined || duration_seconds === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const isViewed = position_seconds >= duration_seconds * 0.95;

    const { data, error } = await supabase
      .from('user_file_progress')
      .upsert({
        user_id: req.user.id,
        file_id: req.params.fileId,
        position_seconds,
        duration_seconds,
        is_viewed: isViewed,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,file_id',
      })
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Update video progress error:', error);
    res.status(500).json({ message: error.message || 'Failed to update progress' });
  }
});

app.post('/api/videos/:fileId/complete', verifyToken, async (req, res) => {
  try {
    const { data: progress, error: progressError } = await supabase
      .from('user_file_progress')
      .select('*')
      .eq('file_id', req.params.fileId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (progressError) throw progressError;

    const { data, error } = await supabase
      .from('user_file_progress')
      .upsert({
        user_id: req.user.id,
        file_id: req.params.fileId,
        position_seconds: progress?.duration_seconds || 0,
        duration_seconds: progress?.duration_seconds || 0,
        is_viewed: true,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,file_id',
      })
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Mark video complete error:', error);
    res.status(500).json({ message: error.message || 'Failed to mark as complete' });
  }
});

app.get('/api/videos/unfinished', verifyToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const { data, error } = await supabase
      .from('user_file_progress')
      .select(`
        *,
        file:files(*)
      `)
      .eq('user_id', req.user.id)
      .eq('is_viewed', false)
      .order('updated_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    res.json(data || []);
  } catch (error) {
    console.error('Get unfinished videos error:', error);
    res.status(500).json({ message: error.message || 'Failed to get unfinished videos' });
  }
});

app.delete('/api/videos/:fileId/progress', verifyToken, async (req, res) => {
  try {
    const { error } = await supabase
      .from('user_file_progress')
      .delete()
      .eq('file_id', req.params.fileId)
      .eq('user_id', req.user.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Reset video progress error:', error);
    res.status(500).json({ message: error.message || 'Failed to reset progress' });
  }
});

app.get('/api/videos/:fileId/stream', verifyToken, async (req, res) => {
  try {
    const { data: file, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', req.params.fileId)
      .eq('owner_id', req.user.id)
      .eq('is_deleted', false)
      .single();

    if (error) throw error;
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const url = `${req.protocol}://${req.get('host')}/api/media/${path.basename(file.path)}`;
    res.json({ url });
  } catch (error) {
    console.error('Get video stream url error:', error);
    res.status(500).json({ message: error.message || 'Failed to get stream url' });
  }
});

app.get('/api/users/me', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      res.json(data);
    } else {
      res.json({
        id: req.user.id,
        email: req.user.email || '',
        name: req.user.email?.split('@')[0] || 'User',
        settings: {
          theme: 'dark',
          viewMode: 'grid',
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: error.message || 'Failed to get profile' });
  }
});

app.patch('/api/users/me', verifyToken, async (req, res) => {
  try {
    const { name } = req.body;

    const { data: currentUser } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: req.user.id,
        email: req.user.email,
        name: name || currentUser?.name || req.user.email?.split('@')[0] || 'User',
        settings: currentUser?.settings || { theme: 'dark', viewMode: 'grid' },
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'id',
      })
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({ message: error.message || 'Failed to update profile' });
  }
});

app.patch('/api/users/me/settings', verifyToken, async (req, res) => {
  try {
    const { settings } = req.body;

    const { data: currentUser } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    const updatedSettings = {
      ...(currentUser?.settings || {}),
      ...settings,
    };

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: req.user.id,
        email: req.user.email,
        name: currentUser?.name || req.user.email?.split('@')[0] || 'User',
        settings: updatedSettings,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'id',
      })
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Update user settings error:', error);
    res.status(500).json({ message: error.message || 'Failed to update settings' });
  }
});

app.get('/api/users/me/statistics', verifyToken, async (req, res) => {
  try {
    const [foldersResult, filesResult, videoResult, imageResult, documentResult] = await Promise.all([
      supabase
        .from('folders')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', req.user.id)
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('size')
        .eq('owner_id', req.user.id)
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', req.user.id)
        .eq('type', 'video')
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', req.user.id)
        .eq('type', 'image')
        .eq('is_deleted', false),

      supabase
        .from('files')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', req.user.id)
        .eq('type', 'document')
        .eq('is_deleted', false),
    ]);

    const totalFolders = foldersResult.count || 0;
    const totalFiles = filesResult.data?.length || 0;
    const totalSize = filesResult.data?.reduce((sum, file) => sum + (file.size || 0), 0) || 0;
    const videoCount = videoResult.count || 0;
    const imageCount = imageResult.count || 0;
    const documentCount = documentResult.count || 0;

    res.json({
      totalFolders,
      totalFiles,
      totalSize,
      videoCount,
      imageCount,
      documentCount,
    });
  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({ message: error.message || 'Failed to get statistics' });
  }
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running on ${HOST}:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Upload directory: ${UPLOAD_DIR}`);
  console.log(`CORS origin: ${process.env.CORS_ORIGIN || '*'}`);
});
