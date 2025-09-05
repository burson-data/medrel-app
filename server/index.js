import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import express from 'express';
import cors from 'cors';
import { sendInvitationEmail, sendPressReleaseEmail, sendReminderEmail } from './emailService.js';
import passport from './passport.js';
import jwt from 'jsonwebtoken';
import pool from './db.js';
import bcrypt from 'bcrypt';
import authRoutes from './routes/auth.js';
import mediaRoutes from './routes/media.js';
import journalistRoutes from './routes/journalists.js';
import deskRoutes from './routes/desks.js';
import clientRoutes from './routes/clients.js';
import eventRoutes from './routes/events.js';
import publicRoutes from './routes/public.js';
import dashboardRoutes from './routes/dashboard.js';
import utilRoutes from './routes/utils.js';
import errorHandler from './middleware/errorHandler.js';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import multer from 'multer';
import fs from 'fs';

const app = express();
const port = process.env.PORT || 3001;

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
	standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers
})

// Apply the rate limiting middleware to all requests
app.use(limiter)

app.use(morgan('combined')); // Logger middleware

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "script-src": ["'self'", "'unsafe-inline'"],
      },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const whitelist = ['http://localhost:3000', 'http://localhost:5173', 'https://your-production-domain.com']; // Ganti dengan domain produksi Anda
const corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1 || !origin) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  }
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(passport.initialize());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/journalists', journalistRoutes);
app.use('/api/desks', deskRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api', utilRoutes);

// Serve frontend
app.use(express.static(path.join(__dirname, '../dist')));

app.get('/{*any}', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.use(errorHandler);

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

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
