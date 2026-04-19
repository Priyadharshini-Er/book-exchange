require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'bookexchange',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL,
      genre VARCHAR(100),
      condition VARCHAR(50),
      posted_by VARCHAR(100) NOT NULL,
      requested_by VARCHAR(100),
      status VARCHAR(50) DEFAULT 'available',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Database initialized');
};

// GET all books
app.get('/api/books', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM books ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add book
app.post('/api/books', async (req, res) => {
  const { title, author, genre, condition, posted_by } = req.body;
  if (!title || !author || !posted_by) {
    return res.status(400).json({ error: 'Title, author and your name are required' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO books (title, author, genre, condition, posted_by) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, author, genre, condition, posted_by]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REQUEST a book (non-owners only)
app.post('/api/books/:id/request', async (req, res) => {
  const { id } = req.params;
  const { requested_by } = req.body;
  try {
    const book = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    if (book.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    const b = book.rows[0];
    if (b.status !== 'available') return res.status(400).json({ error: 'Book is not available' });
    if (b.posted_by.toLowerCase() === requested_by.toLowerCase()) {
      return res.status(400).json({ error: 'You cannot request your own book!' });
    }
    const result = await pool.query(
      'UPDATE books SET status = $1, requested_by = $2 WHERE id = $3 RETURNING *',
      ['requested', requested_by, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// APPROVE a request (owner only)
app.post('/api/books/:id/approve', async (req, res) => {
  const { id } = req.params;
  const { approved_by } = req.body;
  try {
    const book = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    if (book.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    const b = book.rows[0];
    if (b.posted_by.toLowerCase() !== approved_by.toLowerCase()) {
      return res.status(403).json({ error: 'Only the owner can approve!' });
    }
    if (b.status !== 'requested') return res.status(400).json({ error: 'No pending request' });
    const result = await pool.query(
      'UPDATE books SET status = $1 WHERE id = $2 RETURNING *',
      ['exchanged', id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REJECT a request (owner only)
app.post('/api/books/:id/reject', async (req, res) => {
  const { id } = req.params;
  const { rejected_by } = req.body;
  try {
    const book = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    if (book.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    const b = book.rows[0];
    if (b.posted_by.toLowerCase() !== rejected_by.toLowerCase()) {
      return res.status(403).json({ error: 'Only the owner can reject!' });
    }
    const result = await pool.query(
      'UPDATE books SET status = $1, requested_by = NULL WHERE id = $2 RETURNING *',
      ['available', id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE book (owner only)
app.delete('/api/books/:id', async (req, res) => {
  const { id } = req.params;
  const { deleted_by } = req.body;
  try {
    const book = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
    if (book.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    if (book.rows[0].posted_by.toLowerCase() !== deleted_by.toLowerCase()) {
      return res.status(403).json({ error: 'Only the owner can delete!' });
    }
    await pool.query('DELETE FROM books WHERE id = $1', [id]);
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  await initDB();
  console.log(`Server running on port ${PORT}`);
});