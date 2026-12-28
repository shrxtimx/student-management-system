const express = require('express');
const session = require('express-session');
const path = require('path');
const studentRoutes = require('./routes/students');

const app = express();
const PORT = 3000;

// Admin login details (hardcoded to keep the project simple)
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

app.use(express.json());
app.use(session({
  secret: 'student-management-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 }  // stays logged in for 8 hours
}));
app.use(express.static(path.join(__dirname, 'public')));

// Blocks the API if the admin is not logged in
function requireAuth(req, res, next) {
  if (req.session.loggedIn) return next();
  res.status(401).json({ error: 'Please log in first.' });
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    req.session.loggedIn = true;
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Wrong username or password.' });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.use('/api/students', requireAuth, studentRoutes);   // now protected

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));