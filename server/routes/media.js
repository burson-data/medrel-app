import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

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
    const [rows] = await pool.query(`
      SELECT 
        m.*, 
        mg.name as media_group_name,
        GROUP_CONCAT(DISTINCT d.name) AS desks
      FROM media m
      LEFT JOIN media_groups mg ON m.media_group_id = mg.id
      LEFT JOIN media_desks md ON m.id = md.media_id
      LEFT JOIN desks d ON md.desk_id = d.id
      GROUP BY m.id
    `);
    const media = rows.map(row => ({
      ...row,
      desks: row.desks ? row.desks.split(',') : []
    }));
    res.json(media);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', passport.authenticate('jwt', { session: false }), upload.fields([{ name: 'media_profile', maxCount: 1 }, { name: 'logo', maxCount: 1 }]), async (req, res) => {
  try {
    const { name, type, focus, headquarters, redaksiEmail, notes, media_group_id, phone, website, social_media, distribution_area, desks } = req.body;
    const profile_path = req.files['media_profile'] ? req.files['media_profile'][0].path : null;
    const logo_path = req.files['logo'] ? req.files['logo'][0].path : null;
    const [result] = await pool.query(
      'INSERT INTO media (name, type, focus, headquarters, redaksiEmail, notes, media_group_id, profile_path, phone, website, social_media, distribution_area, logo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, type, focus, headquarters, redaksiEmail, notes, media_group_id, profile_path, phone, website, social_media, distribution_area, logo_path]
    );
    const mediaId = result.insertId;

    if (desks && desks.length > 0) {
      for (const deskName of desks) {
        const [[deskRow]] = await pool.query('SELECT id FROM desks WHERE name = ?', [deskName]);
        if (deskRow) {
          await pool.query('INSERT INTO media_desks (media_id, desk_id) VALUES (?, ?)', [mediaId, deskRow.id]);
        }
      }
    }

    res.json({ id: mediaId, ...req.body, profile_path, logo: logo_path });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', passport.authenticate('jwt', { session: false }), upload.fields([{ name: 'media_profile', maxCount: 1 }, { name: 'logo', maxCount: 1 }]), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, focus, headquarters, redaksiEmail, notes, media_group_id, phone, website, social_media, distribution_area, desks } = req.body;
    
    const [[existingMedia]] = await pool.query('SELECT profile_path, logo FROM media WHERE id = ?', [id]);

    let profile_path = existingMedia.profile_path;
    if (req.files['media_profile']) {
      if (existingMedia.profile_path) {
        fs.unlink(existingMedia.profile_path, (err) => {
          if (err) console.error("Error deleting old file:", err);
        });
      }
      profile_path = req.files['media_profile'][0].path;
    }

    let logo_path = existingMedia.logo;
    if (req.files['logo']) {
      if (existingMedia.logo) {
        fs.unlink(existingMedia.logo, (err) => {
          if (err) console.error("Error deleting old file:", err);
        });
      }
      logo_path = req.files['logo'][0].path;
    }

    const [result] = await pool.query(
      'UPDATE media SET name = ?, type = ?, focus = ?, headquarters = ?, redaksiEmail = ?, notes = ?, media_group_id = ?, profile_path = ?, phone = ?, website = ?, social_media = ?, distribution_area = ?, logo = ? WHERE id = ?',
      [name, type, focus, headquarters, redaksiEmail, notes, media_group_id, profile_path, phone, website, social_media, distribution_area, logo_path, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Media not found' });
    }

    if (desks && desks.length > 0) {
      await pool.query('DELETE FROM media_desks WHERE media_id = ?', [id]);
      for (const deskName of desks) {
        const [[deskRow]] = await pool.query('SELECT id FROM desks WHERE name = ?', [deskName]);
        if (deskRow) {
          await pool.query('INSERT INTO media_desks (media_id, desk_id) VALUES (?, ?)', [id, deskRow.id]);
        }
      }
    }

    res.json({ id: parseInt(id), ...req.body, profile_path });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM media WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Media not found' });
    }
    res.json({ message: 'Media deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/names', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT name FROM media');
    res.json(rows.map(row => row.name));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/details', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM media');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Media Group routes
router.get('/groups', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM media_groups');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/groups', passport.authenticate('jwt', { session: false }), upload.single('group_profile'), async (req, res) => {
  try {
    const { name } = req.body;
    const group_profile_path = req.file ? req.file.path : null;
    const [result] = await pool.query(
      'INSERT INTO media_groups (name, group_profile_path) VALUES (?, ?)',
      [name, group_profile_path]
    );
    res.json({ id: result.insertId, name, group_profile_path });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/groups/:id', passport.authenticate('jwt', { session: false }), upload.single('group_profile'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    
    const [[existingGroup]] = await pool.query('SELECT group_profile_path FROM media_groups WHERE id = ?', [id]);

    let group_profile_path = existingGroup.group_profile_path;
    if (req.file) {
      if (existingGroup.group_profile_path) {
        fs.unlink(existingGroup.group_profile_path, (err) => {
          if (err) console.error("Error deleting old file:", err);
        });
      }
      group_profile_path = req.file.path;
    }

    const [result] = await pool.query(
      'UPDATE media_groups SET name = ?, group_profile_path = ? WHERE id = ?',
      [name, group_profile_path, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Media group not found' });
    }
    res.json({ id: parseInt(id), name, group_profile_path });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/groups/:id', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { id } = req.params;
    const [[group]] = await pool.query('SELECT group_profile_path FROM media_groups WHERE id = ?', [id]);
    if (group && group.group_profile_path) {
      fs.unlink(group.group_profile_path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
    }
    const [result] = await pool.query('DELETE FROM media_groups WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Media group not found' });
    }
    res.json({ message: 'Media group deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
