const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all students (with optional search)
router.get('/', (req, res) => {
  const q = req.query.q || '';
  const students = db
    .prepare('SELECT * FROM students WHERE name LIKE ? OR email LIKE ? ORDER BY name')
    .all(`%${q}%`, `%${q}%`);
  res.json(students);
});

// POST add a new student
router.post('/', (req, res) => {
  const { name, email, course, year, phone } = req.body;

  if (!name || !email || !course || !year) {
    return res.status(400).json({ error: 'Name, email, course and year are required.' });
  }

  try {
    const result = db
      .prepare('INSERT INTO students (name, email, course, year, phone) VALUES (?, ?, ?, ?, ?)')
      .run(name, email, course, year, phone);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(409).json({ error: 'A student with this email already exists.' });
  }
});

// PUT update a student
router.put('/:id', (req, res) => {
  const { name, email, course, year, phone } = req.body;
  const result = db
    .prepare('UPDATE students SET name=?, email=?, course=?, year=?, phone=? WHERE id=?')
    .run(name, email, course, year, phone, req.params.id);

  if (result.changes === 0) return res.status(404).json({ error: 'Student not found.' });
  res.json({ ok: true });
});

// DELETE a student
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Student not found.' });
  res.json({ ok: true });
});

module.exports = router;