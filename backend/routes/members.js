const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all members
router.get('/', (req, res) => {
  const members = db.prepare('SELECT * FROM team_members ORDER BY name').all();
  res.json(members);
});

// POST create member
router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const result = db.prepare('INSERT INTO team_members (name) VALUES (?)').run(name.trim());
  res.json({ id: result.lastInsertRowid, name: name.trim() });
});

// DELETE member (occurrences keep assigned_to = NULL via ON DELETE SET NULL)
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM team_members WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
