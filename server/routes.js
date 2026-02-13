const express = require('express');
const { pool } = require('./db');
const router = express.Router();

router.get('/api/habits', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM habits ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/api/habits', async (req, res) => {
  try {
    const { name, description } = req.body;
    const result = await pool.query(
      'INSERT INTO habits (name, description) VALUES ($1, $2) RETURNING *',
      [name, description || '']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/api/habits/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM habits WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/api/habits/logs/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const result = await pool.query(`
      SELECT h.id, h.name, h.description, COALESCE(hl.completed, false) as completed
      FROM habits h
      LEFT JOIN habit_logs hl ON h.id = hl.habit_id AND hl.log_date = $1
      ORDER BY h.created_at
    `, [date]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/api/habits/logs', async (req, res) => {
  try {
    const { habit_id, completed, log_date } = req.body;
    const result = await pool.query(`
      INSERT INTO habit_logs (habit_id, completed, log_date)
      VALUES ($1, $2, $3)
      ON CONFLICT (habit_id, log_date)
      DO UPDATE SET completed = $2
      RETURNING *
    `, [habit_id, completed, log_date]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/api/sleep/:date', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sleep_logs WHERE log_date = $1', [req.params.date]);
    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/api/sleep', async (req, res) => {
  try {
    const { log_date, bed_time, wake_time, hours, quality, notes } = req.body;
    const result = await pool.query(`
      INSERT INTO sleep_logs (log_date, bed_time, wake_time, hours, quality, notes)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (log_date)
      DO UPDATE SET bed_time = $2, wake_time = $3, hours = $4, quality = $5, notes = $6
      RETURNING *
    `, [log_date, bed_time, wake_time, hours, quality, notes]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/api/summary/:date', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM daily_summaries WHERE log_date = $1', [req.params.date]);
    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/api/summary', async (req, res) => {
  try {
    const { log_date, summary, mood, energy } = req.body;
    const result = await pool.query(`
      INSERT INTO daily_summaries (log_date, summary, mood, energy)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (log_date)
      DO UPDATE SET summary = $2, mood = $3, energy = $4
      RETURNING *
    `, [log_date, summary, mood, energy]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/api/stats/weekly', async (req, res) => {
  try {
    const habitStats = await pool.query(`
      SELECT h.name,
        COUNT(CASE WHEN hl.completed THEN 1 END) as completed_count,
        COUNT(hl.id) as total_logs
      FROM habits h
      LEFT JOIN habit_logs hl ON h.id = hl.habit_id
        AND hl.log_date >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY h.id, h.name
      ORDER BY h.name
    `);

    const sleepStats = await pool.query(`
      SELECT AVG(hours) as avg_hours, AVG(quality) as avg_quality
      FROM sleep_logs
      WHERE log_date >= CURRENT_DATE - INTERVAL '7 days'
    `);

    const moodStats = await pool.query(`
      SELECT AVG(mood) as avg_mood, AVG(energy) as avg_energy
      FROM daily_summaries
      WHERE log_date >= CURRENT_DATE - INTERVAL '7 days'
    `);

    res.json({
      habits: habitStats.rows,
      sleep: sleepStats.rows[0],
      mood: moodStats.rows[0]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
