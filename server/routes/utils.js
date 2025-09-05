import express from 'express';
import pool from '../db.js';
import bcrypt from 'bcrypt';

const router = express.Router();

router.get('/generate-hash', (req, res) => {
    const saltRounds = 10;
    const password = 'password';
    bcrypt.hash(password, saltRounds, function(err, hash) {
        if (err) {
            return res.status(500).send('Error generating hash');
        }
        res.send(hash);
    });
});

router.get('/test-db', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.send('Database connection successful.');
    } catch (error) {
        res.status(500).send('Database connection failed.');
    }
});

router.get('/migrate-notifications', async (req, res) => {
    try {
        console.log('Running notification migrations...');
        const columnsToAdd = {
            reminder_sent: "BOOLEAN DEFAULT false",
            coverage_reminder_sent: "BOOLEAN DEFAULT false"
        };
        for (const [column, type] of Object.entries(columnsToAdd)) {
            const [columns] = await pool.query(`SHOW COLUMNS FROM events LIKE '${column}'`);
            if (columns.length === 0) {
                await pool.query(`ALTER TABLE events ADD COLUMN ${column} ${type}`);
                console.log(`Column "${column}" added to "events" table.`);
            }
        }
        
        const [statusColumns] = await pool.query(`SHOW COLUMNS FROM event_journalists LIKE 'status'`);
        if (statusColumns.length === 0) {
            await pool.query(`ALTER TABLE event_journalists ADD COLUMN status VARCHAR(255) DEFAULT 'Invited'`);
            console.log('Column "status" added to "event_journalists" table.');
        }

        const [logoColumns] = await pool.query(`SHOW COLUMNS FROM media LIKE 'logo'`);
        if (logoColumns.length === 0) {
            await pool.query(`ALTER TABLE media ADD COLUMN logo VARCHAR(255)`);
            console.log('Column "logo" added to "media" table.');
        }

        res.status(200).send('Notification migrations completed successfully.');
    } catch (error) {
        console.error('Error running notification migrations:', error);
        res.status(500).send('Error running migrations.');
    }
});

export default router;
