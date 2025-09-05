import express from 'express';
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

router.post('/events/:eventId/coverage/:journalistId', upload.single('file'), async (req, res) => {
    const { eventId, journalistId } = req.params;
    const { title, url } = req.body;
    const file_path = req.file ? req.file.path : null;

    try {
        await pool.query(
            'INSERT INTO event_coverage (event_id, journalist_id, title, url, file_path) VALUES (?, ?, ?, ?, ?)',
            [eventId, journalistId, title, url, file_path]
        );
        res.status(201).json({ message: 'Coverage submitted successfully.' });
    } catch (error) {
        console.error('Error submitting coverage:', error);
        res.status(500).json({ error: 'Failed to submit coverage.' });
    }
});

export default router;
