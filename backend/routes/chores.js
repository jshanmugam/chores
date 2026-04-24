const express = require('express');
const router = express.Router();
const db = require('../db');

const MAX_OCCURRENCES = 10;

function generateDates(startDate, recurrenceType, interval) {
  const dates = [];
  const count = recurrenceType === 'none' ? 1 : MAX_OCCURRENCES;
  // Parse as local date to avoid UTC shift
  const [y, m, d] = startDate.split('-').map(Number);
  let current = new Date(y, m - 1, d);

  for (let i = 0; i < count; i++) {
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);

    if (recurrenceType === 'daily') {
      current.setDate(current.getDate() + interval);
    } else if (recurrenceType === 'weekly') {
      current.setDate(current.getDate() + 7 * interval);
    } else if (recurrenceType === 'monthly') {
      current.setMonth(current.getMonth() + interval);
    } else {
      break;
    }
  }

  return dates;
}

// GET all chores (for management purposes)
router.get('/', (req, res) => {
  const chores = db.prepare('SELECT * FROM chores ORDER BY created_at DESC').all();
  res.json(chores);
});

// POST create chore + occurrences
router.post('/', (req, res) => {
  const {
    title,
    description,
    date,
    time,
    recurrence_type = 'none',
    recurrence_interval = 1,
    assigned_to
  } = req.body;

  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
  if (!date) return res.status(400).json({ error: 'Date is required' });
  if (!time) return res.status(400).json({ error: 'Time is required' });

  const validTypes = ['none', 'daily', 'weekly', 'monthly'];
  if (!validTypes.includes(recurrence_type)) {
    return res.status(400).json({ error: 'Invalid recurrence type' });
  }

  const createChore = db.transaction(() => {
    const choreResult = db.prepare(
      'INSERT INTO chores (title, description, recurrence_type, recurrence_interval) VALUES (?, ?, ?, ?)'
    ).run(title.trim(), description || null, recurrence_type, Number(recurrence_interval));

    const choreId = choreResult.lastInsertRowid;
    const dates = generateDates(date, recurrence_type, Number(recurrence_interval));

    const insertOcc = db.prepare(
      'INSERT INTO chore_occurrences (chore_id, date, time, assigned_to) VALUES (?, ?, ?, ?)'
    );

    for (const d of dates) {
      insertOcc.run(choreId, d, time, assigned_to || null);
    }

    return choreId;
  });

  const choreId = createChore();
  res.json({ id: choreId });
});

// DELETE chore and all its occurrences (cascaded)
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM chores WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
