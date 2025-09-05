import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM clients');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, industry, contact_person, email, phone, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO clients (name, industry, contact_person, email, phone, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, industry, contact_person, email, phone, status]
    );
    res.json({ id: result.insertId, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, industry, contact_person, email, phone, status } = req.body;
    const [result] = await pool.query(
      'UPDATE clients SET name = ?, industry = ?, contact_person = ?, email = ?, phone = ?, status = ? WHERE id = ?',
      [name, industry, contact_person, email, phone, status, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json({ id: parseInt(id), ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM clients WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[client]] = await pool.query('SELECT * FROM clients WHERE id = ?', [id]);
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
