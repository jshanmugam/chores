const express = require('express');
const router = express.Router();
const db = require('../db');

// GET occurrences, optionally filtered by date range
router.get('/', (req, res) => {
  const { start, end } = req.query;

  let query = `
    SELECT
      o.id,
      o.chore_id,
      c.title,
      c.description,
      c.recurrence_type,
      c.recurrence_interval,
      o.date,
      o.time,
      o.assigned_to,
      m.name AS assigned_name,
      o.completed,
      o.completed_at
    FROM chore_occurrences o
    JOIN chores c ON o.chore_id = c.id
    LEFT JOIN team_members m ON o.assigned_to = m.id
  `;

  const params = [];
  if (start && end) {
    query += ' WHERE o.date >= ? AND o.date <= ?';
    params.push(start, end);
  }

  query += ' ORDER BY o.date, o.time';

  const occurrences = db.prepare(query).all(...params);
  // Normalize completed to boolean
  res.json(occurrences.map(o => ({ ...o, completed: o.completed === 1 })));
});

// PATCH update an occurrence (mark complete, reassign)
router.patch('/:id', (req, res) => {
  const { completed, assigned_to } = req.body;
  const sets = [];
  const params = [];

  if (completed !== undefined) {
    sets.push('completed = ?');
    params.push(completed ? 1 : 0);
    sets.push('completed_at = ?');
    params.push(completed ? new Date().toISOString() : null);
  }

  if ('assigned_to' in req.body) {
    sets.push('assigned_to = ?');
    params.push(assigned_to || null);
  }

  if (sets.length === 0) return res.status(400).json({ error: 'Nothing to update' });

  params.push(req.params.id);
  db.prepare(`UPDATE chore_occurrences SET ${sets.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare(`
    SELECT o.id, o.chore_id, c.title, c.description, c.recurrence_type, c.recurrence_interval,
           o.date, o.time, o.assigned_to, m.name AS assigned_name, o.completed, o.completed_at
    FROM chore_occurrences o
    JOIN chores c ON o.chore_id = c.id
    LEFT JOIN team_members m ON o.assigned_to = m.id
    WHERE o.id = ?
  `).get(req.params.id);

  res.json({ ...updated, completed: updated.completed === 1 });
});

// DELETE a single occurrence
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM chore_occurrences WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
