CREATE DATABASE IF NOT EXISTS taskora_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'taskora_app'@'localhost' IDENTIFIED BY 'CHANGE_THIS_TO_A_PASSWORD_YOU_CHOOSE';
GRANT ALL PRIVILEGES ON taskora_db.* TO 'taskora_app'@'localhost';
FLUSH PRIVILEGES;
-- Backend creates its tables automatically when it starts.
