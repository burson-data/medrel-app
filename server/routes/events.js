import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { sendInvitationEmail, sendPressReleaseEmail, sendReminderEmail } from '../emailService.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM events');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [[event]] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', passport.authenticate('jwt', { session: false }), upload.single('file'), async (req, res) => {
  try {
    const { name, date, client_id, type, start_time, end_time, location, description, embargo_date } = req.body;
    const file_path = req.file ? req.file.path : null;
    const [result] = await pool.query(
      'INSERT INTO events (name, date, client_id, type, start_time, end_time, location, description, file_path, embargo_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, date, client_id, type, start_time, end_time, location, description, file_path, embargo_date]
    );
    const [[newEvent]] = await pool.query('SELECT * FROM events WHERE id = ?', [result.insertId]);
    res.json(newEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', passport.authenticate('jwt', { session: false }), upload.single('file'), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, date, client_id, type, start_time, end_time, location, description, embargo_date } = req.body;
        
        let file_path = req.body.file_path || null;
        if (req.file) {
            file_path = req.file.path;
        }

        await pool.query(
            'UPDATE events SET name = ?, date = ?, client_id = ?, type = ?, start_time = ?, end_time = ?, location = ?, description = ?, file_path = ?, embargo_date = ? WHERE id = ?',
            [name, date, client_id, type, start_time, end_time, location, description, file_path, embargo_date, id]
        );
        
        const [[updatedEvent]] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
        res.json(updatedEvent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM event_journalists WHERE event_id = ?', [id]);
    await connection.query('DELETE FROM event_coverage WHERE event_id = ?', [id]);
    const [result] = await connection.query('DELETE FROM events WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Event not found' });
    }

    await connection.commit();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

router.get('/:eventId/journalists', async (req, res) => {
  try {
    const { eventId } = req.params;
    const [rows] = await pool.query(`
      SELECT j.*, 
        GROUP_CONCAT(DISTINCT m.name) AS media,
        GROUP_CONCAT(DISTINCT d.name) AS desks
      FROM journalists j
      JOIN event_journalists ej ON j.id = ej.journalist_id
      LEFT JOIN journalist_media jm ON j.id = jm.journalist_id
      LEFT JOIN media m ON jm.media_id = m.id
      LEFT JOIN journalist_desks jd ON j.id = jd.journalist_id
      LEFT JOIN desks d ON jd.desk_id = d.id
      WHERE ej.event_id = ?
      GROUP BY j.id
    `, [eventId]);
     const journalists = rows.map(row => ({
      ...row,
      media: row.media ? row.media.split(',') : [],
      desks: row.desks ? row.desks.split(',') : []
    }));
    res.json(journalists);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:eventId/assign', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { eventId } = req.params;
    const { journalistIds } = req.body;
    
    await pool.query('DELETE FROM event_journalists WHERE event_id = ?', [eventId]);

    if (journalistIds && journalistIds.length > 0) {
      const values = journalistIds.map(journalistId => [eventId, journalistId]);
      await pool.query('INSERT INTO event_journalists (event_id, journalist_id) VALUES ?', [values]);
    }
    
    res.json({ message: 'Journalists assigned successfully' });
  } catch (error) {
    console.error('Assign error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:eventId/assign/:journalistId', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { eventId, journalistId } = req.params;
    await pool.query('DELETE FROM event_journalists WHERE event_id = ? AND journalist_id = ?', [eventId, journalistId]);
    res.json({ message: 'Journalist unassigned successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:eventId/journalists/:journalistId', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { eventId, journalistId } = req.params;
    const { status } = req.body;
    try {
        await pool.query(
            'UPDATE event_journalists SET status = ? WHERE event_id = ? AND journalist_id = ?',
            [status, eventId, journalistId]
        );
        res.json({ message: 'Status updated successfully.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id/coverage', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query(
            `SELECT ec.*, j.name as journalist_name 
             FROM event_coverage ec 
             JOIN journalists j ON ec.journalist_id = j.id 
             WHERE ec.event_id = ?`,
            [id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/:id/send-invites', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.params;
    const { journalistIds } = req.body;

    try {
        const [[event]] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }

        const [journalists] = await pool.query('SELECT * FROM journalists WHERE id IN (?)', [journalistIds]);

        for (const journalist of journalists) {
            if (event.type === 'press_release') {
                await sendPressReleaseEmail(journalist, event);
            } else {
                await sendInvitationEmail(journalist, event);
            }
        }

        res.json({ message: 'Invitations sent successfully.' });
    } catch (error) {
        console.error('Error sending invites:', error);
        res.status(500).json({ error: 'Failed to send invitations.' });
    }
});

router.post('/:id/send-reminders', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.params;

    try {
        const [[event]] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }

        const [journalists] = await pool.query(
            `SELECT j.* FROM journalists j
             JOIN event_journalists ej ON j.id = ej.journalist_id
             WHERE ej.event_id = ?`,
            [id]
        );

        for (const journalist of journalists) {
            await sendReminderEmail(journalist, event);
        }

        res.json({ message: 'Reminders sent successfully.' });
    } catch (error) {
        console.error('Error sending reminders:', error);
        res.status(500).json({ error: 'Failed to send reminders.' });
    }
});

export default router;
