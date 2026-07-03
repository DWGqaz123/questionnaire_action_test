import Database, { Database as DatabaseType } from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(__dirname, '../../data/survey.db');

const db: DatabaseType = new Database(DB_PATH);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    choice TEXT NOT NULL CHECK (choice IN ('A', 'B')),
    client_id TEXT NOT NULL,
    ip_hash TEXT,
    voted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_unique ON votes(client_id, group_id);
  CREATE INDEX IF NOT EXISTS idx_votes_group_id ON votes(group_id);
`);

export default db;
