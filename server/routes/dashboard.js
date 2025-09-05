import express from 'express';
import passport from '../passport.js';
import pool from '../db.js';

const router = express.Router();

router.get('/stats', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        const [[{ total_events }]] = await pool.query('SELECT COUNT(*) as total_events FROM events');
        const [[{ total_journalists }]] = await pool.query('SELECT COUNT(*) as total_journalists FROM journalists');
        const [[{ total_media }]] = await pool.query('SELECT COUNT(*) as total_media FROM media');
        const [media_coverage] = await pool.query(`
            SELECT m.name, COUNT(ec.id) as coverage_count
            FROM event_coverage ec
            JOIN journalists j ON ec.journalist_id = j.id
            JOIN journalist_media jm ON j.id = jm.journalist_id
            JOIN media m ON jm.media_id = m.id
            GROUP BY m.name
            ORDER BY coverage_count DESC
            LIMIT 5
        `);
        
        res.json({
            total_events,
            total_journalists,
            total_media,
            media_coverage
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
