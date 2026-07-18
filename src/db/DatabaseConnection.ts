import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

const SCHEMA_PATH = path.join(__dirname, '../../db/schema.sql');

export class DatabaseConnection {
  private static instance: Database.Database;

  static getInstance(dbPath?: string): Database.Database {
    if (!DatabaseConnection.instance) {
      const resolvedPath = dbPath ?? path.join(__dirname, '../../db/fretwise.sqlite');
      const db = new Database(resolvedPath);
      db.pragma('foreign_keys = ON');
      db.pragma('journal_mode = WAL');
      db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));
      DatabaseConnection.instance = db;
    }
    return DatabaseConnection.instance;
  }
}
