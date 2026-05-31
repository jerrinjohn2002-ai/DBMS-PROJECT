const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ─── Serve Static Files ───────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── MySQL Connection Pool ────────────────────────────────────────────────────
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'student_events',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ─── Initialize DB Tables ─────────────────────────────────────────────────────
async function initDB() {
  const conn = await pool.getConnection();
  try {
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        department VARCHAR(100),
        year INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        category VARCHAR(50) DEFAULT 'General',
        location VARCHAR(200),
        event_date DATE NOT NULL,
        event_time TIME,
        max_participants INT DEFAULT 100,
        status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        event_id INT NOT NULL,
        registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        UNIQUE KEY unique_reg (student_id, event_id)
      )
    `);

    console.log('✅ Database tables initialized');
  } finally {
    conn.release();
  }
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  try {
    await pool.execute('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', error: err.message });
  }
});

// ─── STUDENTS ROUTES ──────────────────────────────────────────────────────────
app.get('/api/students', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/students', async (req, res) => {
  const { name, email, department, year } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO students (name, email, department, year) VALUES (?, ?, ?, ?)',
      [name, email, department, year]
    );
    res.status(201).json({ id: result.insertId, name, email, department, year });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/students/:id', async (req, res) => {
  const { name, email, department, year } = req.body;
  try {
    await pool.execute(
      'UPDATE students SET name=?, email=?, department=?, year=? WHERE id=?',
      [name, email, department, year, req.params.id]
    );
    res.json({ message: 'Updated successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM students WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── EVENTS ROUTES ────────────────────────────────────────────────────────────
app.get('/api/events', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT e.*, COUNT(r.id) AS registered_count
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id
      GROUP BY e.id
      ORDER BY e.event_date ASC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/events', async (req, res) => {
  const { title, description, category, location, event_date, event_time, max_participants, status } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO events (title, description, category, location, event_date, event_time, max_participants, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, category, location, event_date, event_time, max_participants || 100, status || 'upcoming']
    );
    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/events/:id', async (req, res) => {
  const { title, description, category, location, event_date, event_time, max_participants, status } = req.body;
  try {
    await pool.execute(
      'UPDATE events SET title=?, description=?, category=?, location=?, event_date=?, event_time=?, max_participants=?, status=? WHERE id=?',
      [title, description, category, location, event_date, event_time, max_participants, status, req.params.id]
    );
    res.json({ message: 'Updated successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/events/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM events WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── REGISTRATIONS ROUTES ─────────────────────────────────────────────────────
app.get('/api/registrations', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT r.id, r.registered_at,
        s.id AS student_id, s.name AS student_name, s.email, s.department,
        e.id AS event_id, e.title AS event_title, e.event_date, e.category
      FROM registrations r
      JOIN students s ON r.student_id = s.id
      JOIN events e ON r.event_id = e.id
      ORDER BY r.registered_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/registrations', async (req, res) => {
  const { student_id, event_id } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO registrations (student_id, event_id) VALUES (?, ?)',
      [student_id, event_id]
    );
    res.status(201).json({ id: result.insertId, student_id, event_id });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: 'Student already registered for this event' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

app.delete('/api/registrations/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM registrations WHERE id=?', [req.params.id]);
    res.json({ message: 'Registration cancelled' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── STATS ROUTE ──────────────────────────────────────────────────────────────
app.get('/api/stats', async (req, res) => {
  try {
    const [[{ total_students }]] = await pool.execute('SELECT COUNT(*) AS total_students FROM students');
    const [[{ total_events }]] = await pool.execute('SELECT COUNT(*) AS total_events FROM events');
    const [[{ total_registrations }]] = await pool.execute('SELECT COUNT(*) AS total_registrations FROM registrations');
    const [[{ upcoming_events }]] = await pool.execute("SELECT COUNT(*) AS upcoming_events FROM events WHERE status='upcoming'");
    res.json({ total_students, total_events, total_registrations, upcoming_events });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Fallback to index.html for SPA routing ───────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
initDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
}).catch(err => {
  console.error('❌ Failed to initialize DB:', err.message);
  process.exit(1);
});
