import { open } from '@op-engineering/op-sqlite';

let dbInstance = null;

export function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  if (typeof open !== 'function') {
    throw new Error('op-sqlite open() is unavailable in this build. Use a development build with native modules.');
  }

  dbInstance = open({
    name: 'survival_data.sqlite',
    location: 'default',
  });

  return dbInstance;
}

export async function initializeDatabase() {
  const db = getDatabase();

  // Placeholder schema for first-run fallback data.
  db.execute(`
    CREATE TABLE IF NOT EXISTS survival_chunks (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL
    );
  `);

  return db;
}
