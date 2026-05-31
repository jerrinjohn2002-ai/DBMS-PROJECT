# 🎓 Student Event Management System (SEMS)

A full-stack student event management platform with a MySQL backend,
Express REST API, and an animated React frontend.

---

## 📁 Project Structure

```
sems/
├── backend/
│   ├── server.js       ← Express + MySQL API
│   ├── schema.sql      ← DB schema + seed data
│   └── package.json
└── frontend/
    └── src/
        └── App.jsx     ← Full React application
```

---

## 🗄️ 1. MySQL Setup

```sql
-- In MySQL Workbench or CLI:
source backend/schema.sql;
```

This creates the `student_events` database with 3 tables:
- `students` — student profiles
- `events`   — event records
- `registrations` — many-to-many join

---

## ⚙️ 2. Backend Setup

```bash
cd backend
npm install
```

Edit `server.js` and update these values:
```js
const pool = mysql.createPool({
  host:     'localhost',
  user:     'root',
  password: 'YOUR_MYSQL_PASSWORD',   // ← change this
  database: 'student_events',
});
```

Or use environment variables:
```bash
DB_HOST=localhost DB_USER=root DB_PASSWORD=secret DB_NAME=student_events node server.js
```

Start the server:
```bash
npm start           # production
npm run dev         # with auto-reload (nodemon)
```

Server runs at: `http://localhost:5000`

---

## 🎨 3. Frontend Setup

The `App.jsx` is a self-contained React artifact that works in Claude's
artifact renderer. To run it locally:

```bash
# Option A — Create React App
npx create-react-app sems-frontend
cp frontend/src/App.jsx sems-frontend/src/App.jsx
cd sems-frontend && npm start

# Option B — Vite
npm create vite@latest sems-frontend -- --template react
cp frontend/src/App.jsx sems-frontend/src/App.jsx
cd sems-frontend && npm install && npm run dev
```

---

## 🌐 REST API Reference

| Method | Endpoint                  | Description            |
|--------|---------------------------|------------------------|
| GET    | /api/health               | DB health check        |
| GET    | /api/stats                | Dashboard statistics   |
| GET    | /api/students             | List all students      |
| POST   | /api/students             | Add a student          |
| PUT    | /api/students/:id         | Update a student       |
| DELETE | /api/students/:id         | Delete a student       |
| GET    | /api/events               | List all events        |
| POST   | /api/events               | Create an event        |
| PUT    | /api/events/:id           | Update an event        |
| DELETE | /api/events/:id           | Delete an event        |
| GET    | /api/registrations        | List registrations     |
| POST   | /api/registrations        | Register student       |
| DELETE | /api/registrations/:id    | Cancel registration    |

---

## ✨ Features

- **Dashboard** — Animated stat counters, upcoming event previews
- **Events** — Grid/Table view, filter by category, fill progress bar
- **Students** — Search, add, edit, delete with department badges
- **Registrations** — Student ↔ Event enrollment with duplicate prevention
- **Demo Mode** — App works offline with mock data when backend is down
- **Toasts** — Animated feedback notifications for all actions
- **Dark Theme** — Deep navy/black space aesthetic with glowing accents
- **Animations** — Staggered fade-ups, scale-in modals, hover lifts

---

## 🔧 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Database  | MySQL 8+                          |
| Backend   | Node.js, Express, mysql2          |
| Frontend  | React 18, CSS animations          |
| Fonts     | Syne (display), DM Sans (body)    |
| Icons     | Emoji (zero dependencies)         |
