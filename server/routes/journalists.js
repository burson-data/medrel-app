import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { media_group_id } = req.query;
    let query = `
      SELECT 
        j.*, 
        GROUP_CONCAT(DISTINCT m.name) AS media_names,
        GROUP_CONCAT(DISTINCT d.name) AS desk_names
      FROM journalists j
      LEFT JOIN journalist_media jm ON j.id = jm.journalist_id
      LEFT JOIN media m ON jm.media_id = m.id
      LEFT JOIN journalist_desks jd ON j.id = jd.journalist_id
      LEFT JOIN desks d ON jd.desk_id = d.id
    `;
    const params = [];
    if (media_group_id) {
      query += ` WHERE m.media_group_id = ?`;
      params.push(media_group_id);
    }
    query += ` GROUP BY j.id`;

    const [rows] = await pool.query(query, params);
    const journalists = rows.map(row => ({
      ...row,
      media: row.media_names ? row.media_names.split(',') : [],
      desks: row.desk_names ? row.desk_names.split(',') : []
    }));
    res.json(journalists);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[journalist]] = await pool.query('SELECT * FROM journalists WHERE id = ?', [id]);
    if (!journalist) {
      return res.status(404).json({ message: 'Journalist not found' });
    }
    res.json(journalist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { name, email, phone, location, position, avatar, media, desks } = req.body;
    const [result] = await pool.query(
      'INSERT INTO journalists (name, email, phone, location, position, avatar) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, location, position, avatar]
    );
    const journalistId = result.insertId;

    if (media && media.length > 0) {
      for (const mediaName of media) {
        const [[mediaRow]] = await pool.query('SELECT id FROM media WHERE name = ?', [mediaName]);
        if (mediaRow) {
          await pool.query('INSERT INTO journalist_media (journalist_id, media_id) VALUES (?, ?)', [journalistId, mediaRow.id]);
        }
      }
    }

    if (desks && desks.length > 0) {
      for (const deskName of desks) {
        const [[deskRow]] = await pool.query('SELECT id FROM desks WHERE name = ?', [deskName]);
        if (deskRow) {
          await pool.query('INSERT INTO journalist_desks (journalist_id, desk_id) VALUES (?, ?)', [journalistId, deskRow.id]);
        }
      }
    }

    res.json({ id: journalistId, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, location, position, avatar, media, desks } = req.body;
    await pool.query(
      'UPDATE journalists SET name = ?, email = ?, phone = ?, location = ?, position = ?, avatar = ? WHERE id = ?',
      [name, email, phone, location, position, avatar, id]
    );

    if (media && media.length > 0) {
      await pool.query('DELETE FROM journalist_media WHERE journalist_id = ?', [id]);
      for (const mediaName of media) {
        const [[mediaRow]] = await pool.query('SELECT id FROM media WHERE name = ?', [mediaName]);
        if (mediaRow) {
          await pool.query('INSERT INTO journalist_media (journalist_id, media_id) VALUES (?, ?)', [id, mediaRow.id]);
        }
      }
    }

    if (desks && desks.length > 0) {
      await pool.query('DELETE FROM journalist_desks WHERE journalist_id = ?', [id]);
      for (const deskName of desks) {
        const [[deskRow]] = await pool.query('SELECT id FROM desks WHERE name = ?', [deskName]);
        if (deskRow) {
          await pool.query('INSERT INTO journalist_desks (journalist_id, desk_id) VALUES (?, ?)', [id, deskRow.id]);
        }
      }
    }

    res.json({ id: parseInt(id), ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM journalist_media WHERE journalist_id = ?', [id]);
    await pool.query('DELETE FROM journalist_desks WHERE journalist_id = ?', [id]);
    await pool.query('DELETE FROM journalists WHERE id = ?', [id]);
    res.json({ message: 'Journalist deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
