import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('photo_organizer.db');
  await initializeDatabase(db);
  return db;
}

async function initializeDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync('PRAGMA foreign_keys = ON;');

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      uri TEXT NOT NULL,
      filename TEXT NOT NULL,
      width INTEGER,
      height INTEGER,
      file_size INTEGER,
      media_type TEXT,
      created_at INTEGER,
      location_lat REAL,
      location_lng REAL,
      dhash TEXT,
      status TEXT DEFAULT 'pending',
      classified_at INTEGER,
      primary_category TEXT,
      confidence REAL,
      has_faces INTEGER DEFAULT 0,
      face_count INTEGER DEFAULT 0,
      is_outdoor INTEGER DEFAULT 0,
      raw_labels TEXT,
      dominant_colors TEXT,
      created_in_app_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE INDEX IF NOT EXISTS idx_photos_dhash ON photos(dhash);
    CREATE INDEX IF NOT EXISTS idx_photos_status ON photos(status);
    CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at);
    CREATE INDEX IF NOT EXISTS idx_photos_primary_category ON photos(primary_category);

    CREATE TABLE IF NOT EXISTS albums (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      cover_photo_id TEXT,
      category TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now')),
      photo_count INTEGER DEFAULT 0,
      FOREIGN KEY (cover_photo_id) REFERENCES photos(id)
    );

    CREATE TABLE IF NOT EXISTS album_photos (
      album_id TEXT NOT NULL,
      photo_id TEXT NOT NULL,
      added_at INTEGER DEFAULT (strftime('%s','now')),
      PRIMARY KEY (album_id, photo_id),
      FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE,
      FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_album_photos_photo ON album_photos(photo_id);
    CREATE INDEX IF NOT EXISTS idx_album_photos_album ON album_photos(album_id);

    CREATE TABLE IF NOT EXISTS photo_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      photo_id TEXT NOT NULL,
      tag TEXT NOT NULL,
      source TEXT DEFAULT 'ai',
      score REAL,
      FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tags_photo ON photo_tags(photo_id);
    CREATE INDEX IF NOT EXISTS idx_tags_tag ON photo_tags(tag);

    CREATE TABLE IF NOT EXISTS duplicate_groups (
      id TEXT PRIMARY KEY,
      keep_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at INTEGER DEFAULT (strftime('%s','now')),
      FOREIGN KEY (keep_id) REFERENCES photos(id)
    );

    CREATE TABLE IF NOT EXISTS duplicate_group_photos (
      group_id TEXT NOT NULL,
      photo_id TEXT NOT NULL,
      PRIMARY KEY (group_id, photo_id),
      FOREIGN KEY (group_id) REFERENCES duplicate_groups(id) ON DELETE CASCADE,
      FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scan_sessions (
      id TEXT PRIMARY KEY,
      started_at INTEGER,
      completed_at INTEGER,
      total_scanned INTEGER DEFAULT 0,
      new_photos INTEGER DEFAULT 0,
      duplicates_found INTEGER DEFAULT 0,
      cursor TEXT,
      status TEXT DEFAULT 'running'
    );
  `);
}
