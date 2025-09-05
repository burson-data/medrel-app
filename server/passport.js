import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import pool from './db.js';
import bcrypt from 'bcrypt';

// Local Strategy for username/password login
passport.use(new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return done(null, false, { message: 'Incorrect email.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return done(null, false, { message: 'Incorrect password.' });
    }
    return done(null, user);
  } catch (error) {
    return done(error);
  }
}));

// JWT Strategy for token-based authentication
const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET
};

passport.use(new JwtStrategy(opts, async (jwt_payload, done) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [jwt_payload.id]);
    if (rows.length > 0) {
      return done(null, rows[0]);
    } else {
      return done(null, false);
    }
  } catch (error) {
    return done(error, false);
  }
}));

// Google Strategy for OAuth
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE googleId = ?', [profile.id]);
      if (rows.length > 0) {
        return done(null, rows[0]);
      } else {
        const [result] = await pool.query(
          'INSERT INTO users (googleId, name, email, role) VALUES (?, ?, ?, ?)',
          [profile.id, profile.displayName, profile.emails[0].value, 'user']
        );
        const [[newUser]] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
        return done(null, newUser);
      }
    } catch (error) {
      return done(error, false);
    }
  }
));

export default passport;
