const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;

const pool = new Pool({
  connectionString,
  ssl: connectionString && connectionString.includes('sslmode=require') ? { rejectUnauthorized: false } : false
});

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS habits (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS habit_logs (
        id SERIAL PRIMARY KEY,
        habit_id INTEGER REFERENCES habits(id) ON DELETE CASCADE,
        completed BOOLEAN DEFAULT false,
        log_date DATE DEFAULT CURRENT_DATE,
        UNIQUE(habit_id, log_date)
      );

      CREATE TABLE IF NOT EXISTS sleep_logs (
        id SERIAL PRIMARY KEY,
        log_date DATE DEFAULT CURRENT_DATE UNIQUE,
        bed_time TEXT,
        wake_time TEXT,
        hours NUMERIC(4,2),
        quality INTEGER CHECK (quality >= 1 AND quality <= 5),
        notes TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS daily_summaries (
        id SERIAL PRIMARY KEY,
        log_date DATE DEFAULT CURRENT_DATE UNIQUE,
        summary TEXT DEFAULT '',
        mood INTEGER CHECK (mood >= 1 AND mood <= 5),
        energy INTEGER CHECK (energy >= 1 AND energy <= 5)
      );
    `);
    console.log('Database tables initialized');
  } finally {
    client.release();
  }
}

module.exports = { pool, initDB };
