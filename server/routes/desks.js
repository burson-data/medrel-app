import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';

const router = express.Router();

router.get('/names', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT name FROM desks');
    res.json(rows.map(row => row.name));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM desks');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name } = req.body;
    const [result] = await pool.query(
      'INSERT INTO desks (name) VALUES (?)',
      [name]
    );
    res.json({ id: result.insertId, name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
