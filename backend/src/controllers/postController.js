import pool from '../config/db.js';
import { removeImage } from '../middleware/upload.js';


function toResponse(req, post) {
  return {
    ...post,
    image_url: `${req.protocol}://${req.get('host')}/uploads/${post.image}`,
  };
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ success: false, message: 'Invalid post id' });
    return null;
  }
  return id;
}

async function findPost(id) {
  const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
  return rows[0] || null;
}


export async function getPosts(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM posts ORDER BY publish_date DESC, id DESC'
    );
    res.json({ success: true, count: rows.length, data: rows.map((p) => toResponse(req, p)) });
  } catch (err) {
    next(err);
  }
}


export async function getPost(req, res, next) {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const post = await findPost(id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: toResponse(req, post) });
  } catch (err) {
    next(err);
  }
}


export async function createPost(req, res, next) {
  try {
    const { title, description, publish_date } = req.validated;
    const [result] = await pool.query(
      'INSERT INTO posts (title, description, image, publish_date) VALUES (?, ?, ?, ?)',
      [title, description, req.file.filename, publish_date]
    );
    const post = await findPost(result.insertId);
    res.status(201).json({ success: true, message: 'Post created', data: toResponse(req, post) });
  } catch (err) {
    await removeImage(req.file?.filename);
    next(err);
  }
}


export async function updatePost(req, res, next) {
  try {
    const id = parseId(req, res);
    if (id === null) {
      await removeImage(req.file?.filename);
      return;
    }
    const existing = await findPost(id);
    if (!existing) {
      await removeImage(req.file?.filename);
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { title, description, publish_date } = req.validated;
    const image = req.file ? req.file.filename : existing.image;

    await pool.query(
      'UPDATE posts SET title = ?, description = ?, image = ?, publish_date = ? WHERE id = ?',
      [title, description, image, publish_date, id]
    );
    if (req.file) await removeImage(existing.image);
    const post = await findPost(id);
    res.json({ success: true, message: 'Post updated', data: toResponse(req, post) });
  } catch (err) {
    await removeImage(req.file?.filename);
    next(err);
  }
}

export async function deletePost(req, res, next) {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const existing = await findPost(id);
    if (!existing) return res.status(404).json({ success: false, message: 'Post not found' });
    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
    await removeImage(existing.image);
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
}
