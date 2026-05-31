-- ═══════════════════════════════════════════════════════════════
-- Student Event Management System — MySQL Schema
-- Run this ONCE to create the database and seed sample data
-- ═══════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS student_events CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_events;
show tables;
select * from events;
-- ── Students ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) UNIQUE NOT NULL,
  department    VARCHAR(100),
  year          INT CHECK (year BETWEEN 1 AND 6),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Events ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(200) NOT NULL,
  description      TEXT,
  category         VARCHAR(50) DEFAULT 'General',
  location         VARCHAR(200),
  event_date       DATE NOT NULL,
  event_time       TIME,
  max_participants INT DEFAULT 100,
  status           ENUM('upcoming','ongoing','completed','cancelled') DEFAULT 'upcoming',
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Registrations ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS registrations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  event_id      INT NOT NULL,
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id)   REFERENCES events(id)   ON DELETE CASCADE,
  UNIQUE KEY unique_reg (student_id, event_id)
);

-- ── Seed Data ─────────────────────────────────────────────────
INSERT INTO students (name, email, department, year) VALUES
  ('Aarav Sharma',   'aarav@college.edu',   'Computer Science',  2),
  ('Priya Nair',     'priya@college.edu',   'Electronics',       3),
  ('Rahul Menon',    'rahul@college.edu',   'Mechanical',        1),
  ('Ananya Pillai',  'ananya@college.edu',  'Civil',             4),
  ('Kiran Thomas',   'kiran@college.edu',   'Computer Science',  2);

INSERT INTO events (title, description, category, location, event_date, event_time, max_participants, status) VALUES
  ('TechFest 2026',       'Annual technology festival with hackathons, robotics, and coding competitions.',  'Tech',     'Main Auditorium',   '2026-06-15', '09:00:00', 300, 'upcoming'),
  ('Cultural Night',      'A celebration of art, music, dance, and drama from across the nation.',           'Cultural', 'Open Air Theatre',  '2026-06-20', '18:00:00', 500, 'upcoming'),
  ('Sports Day',          'Inter-department sports competition including athletics, cricket, and football.',  'Sports',   'College Ground',    '2026-05-30', '08:00:00', 200, 'upcoming'),
  ('Workshop: AI & ML',   'Hands-on workshop on Artificial Intelligence and Machine Learning basics.',       'Workshop', 'CS Lab Block',      '2026-05-20', '10:00:00',  60, 'upcoming'),
  ('Alumni Meet 2026',    'Annual alumni gathering and networking event.',                                   'Seminar',  'Seminar Hall',      '2026-07-01', '11:00:00', 150, 'upcoming');

INSERT INTO registrations (student_id, event_id) VALUES
  (1, 1), (1, 4), (2, 2), (2, 3), (3, 3), (4, 5), (5, 1), (5, 4);

SELECT 'Schema created and seeded successfully!' AS result;
