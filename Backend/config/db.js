import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'taskora_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'taskora_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  ssl: undefined,
  allowPublicKeyRetrieval: true
});

export async function initializeDatabase() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS tasks (
      id VARCHAR(80) NOT NULL PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      deadline DATE NOT NULL,
      priority ENUM('high','medium','low') NOT NULL DEFAULT 'medium',
      status ENUM('todo','in-progress','completed') NOT NULL DEFAULT 'todo',
      category_id VARCHAR(80),
      created_at DATETIME(3) NOT NULL,
      completed_at DATE NULL,
      INDEX idx_tasks_user (user_id),
      CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS categories (
      id VARCHAR(80) NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(100) NOT NULL,
      color VARCHAR(20) NOT NULL DEFAULT '#7563df',
      PRIMARY KEY (id, user_id),
      INDEX idx_categories_user (user_id),
      CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS user_settings (
      user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
      user_name VARCHAR(100) NOT NULL DEFAULT 'Alex',
      theme ENUM('light','dark') NOT NULL DEFAULT 'light',
      custom_quote TEXT,
      quote_index INT NOT NULL DEFAULT 0,
      CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS focus_sessions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      task_id VARCHAR(80) NULL,
      session_date DATE NOT NULL,
      minutes INT NOT NULL DEFAULT 25,
      mode ENUM('focus','break') NOT NULL DEFAULT 'focus',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_focus_user_date (user_id, session_date),
      CONSTRAINT fk_focus_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`
  ];
  for (const sql of statements) await pool.query(sql);
}
