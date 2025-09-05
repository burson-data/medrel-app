import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

async function seedDatabase() {
  const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  };
  let connection;
  try {
    // Connect without a specific database to create it
    const tempDbConfig = { ...dbConfig };
    delete tempDbConfig.database;
    
    console.log('Connecting to MySQL to create database...');
    connection = await mysql.createConnection(tempDbConfig);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;`);
    console.log(`Database '${dbConfig.database}' ensured to exist.`);
    await connection.end();

    // Reconnect to the specific database
    console.log(`Connecting to '${dbConfig.database}'...`);
    connection = await mysql.createConnection(dbConfig);
    console.log('Database connection successful.');

    await connection.query('SET FOREIGN_KEY_CHECKS = 0;');
    await connection.query('DROP TABLE IF EXISTS journalist_desks;');
    await connection.query('DROP TABLE IF EXISTS journalist_media;');
    await connection.query('DROP TABLE IF EXISTS desks;');
    await connection.query('DROP TABLE IF EXISTS event_coverage;');
    await connection.query('DROP TABLE IF EXISTS event_journalists;');
    await connection.query('DROP TABLE IF EXISTS events;');
    await connection.query('DROP TABLE IF EXISTS journalists;');
    await connection.query('DROP TABLE IF EXISTS media;');
    await connection.query('DROP TABLE IF EXISTS users;');
    await connection.query('DROP TABLE IF EXISTS clients');
    await connection.query('DROP TABLE IF EXISTS media_groups');
    await connection.query('DROP TABLE IF EXISTS media_desks');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1;');

    await connection.query(`
      CREATE TABLE clients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        industry VARCHAR(255),
        contact_person VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(255),
        status VARCHAR(255)
      )
    `);
    console.log('Table "clients" created.');

    await connection.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255),
        role VARCHAR(255) NOT NULL,
        googleId VARCHAR(255) UNIQUE
      )
    `);
    console.log('Table "users" created.');

    await connection.query(`
      CREATE TABLE media (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(255),
        headquarters VARCHAR(255),
        founded VARCHAR(255),
        focus TEXT,
        website VARCHAR(255),
        journalists INT,
        redaksiEmail VARCHAR(255),
        notes TEXT,
        profile_path VARCHAR(255),
        logo VARCHAR(255),
        phone VARCHAR(255),
        social_media TEXT,
        distribution_area VARCHAR(255)
      )
    `);
    console.log('Table "media" created.');

    await connection.query(`
      CREATE TABLE journalists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(255),
        location VARCHAR(255),
        position VARCHAR(255),
        avatar TEXT
      )
    `);
    console.log('Table "journalists" created.');

    await connection.query(`
      CREATE TABLE desks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE
      )
    `);
    console.log('Table "desks" created.');

    await connection.query(`
      CREATE TABLE journalist_media (
        journalist_id INT,
        media_id INT,
        PRIMARY KEY (journalist_id, media_id),
        FOREIGN KEY (journalist_id) REFERENCES journalists(id) ON DELETE CASCADE,
        FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "journalist_media" created.');

    await connection.query(`
      CREATE TABLE journalist_desks (
        journalist_id INT,
        desk_id INT,
        PRIMARY KEY (journalist_id, desk_id),
        FOREIGN KEY (journalist_id) REFERENCES journalists(id) ON DELETE CASCADE,
        FOREIGN KEY (desk_id) REFERENCES desks(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "journalist_desks" created.');

    await connection.query(`
      CREATE TABLE media_desks (
        media_id INT,
        desk_id INT,
        PRIMARY KEY (media_id, desk_id),
        FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE,
        FOREIGN KEY (desk_id) REFERENCES desks(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "media_desks" created.');

    await connection.query(`
      CREATE TABLE media_groups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        group_profile_path VARCHAR(255)
      )
    `);
    console.log('Table "media_groups" created.');

    await connection.query(`
      ALTER TABLE media
      ADD COLUMN media_group_id INT,
      ADD FOREIGN KEY (media_group_id) REFERENCES media_groups(id) ON DELETE SET NULL;
    `);
    console.log('Table "media" altered.');

    await connection.query(`
      CREATE TABLE events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        date DATE,
        client_id INT,
        type VARCHAR(255),
        start_time TIME,
        end_time TIME,
        location VARCHAR(255),
        description TEXT,
        file_path VARCHAR(255),
        embargo_date DATETIME,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "events" created.');

    await connection.query(`
      CREATE TABLE event_journalists (
        event_id INT,
        journalist_id INT,
        status VARCHAR(50) DEFAULT 'Invited',
        PRIMARY KEY (event_id, journalist_id),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (journalist_id) REFERENCES journalists(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "event_journalists" created.');

    await connection.query(`
      CREATE TABLE event_coverage (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT,
        journalist_id INT,
        title VARCHAR(255),
        url VARCHAR(255),
        file_path VARCHAR(255),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (journalist_id) REFERENCES journalists(id) ON DELETE CASCADE
      )
    `);
    console.log('Table "event_coverage" created.');

    // Insert a default admin user
    console.log('Seeding admin user...');
    const adminPassword = await bcrypt.hash('1234567890', 10);
    await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Jay Adi', 'jay.adi@bursonglobal.com', adminPassword, 'admin']
    );

    console.log('Database seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('Database connection refused. Please ensure your MySQL server is running and the credentials in .env are correct.');
    }
  } finally {
    if (connection) {
      console.log('Closing database connection.');
      await connection.end();
    }
  }
}

seedDatabase();
