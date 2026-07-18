import Database from 'better-sqlite3';

export class SettingsRepository {
  private readonly stmts: {
    get: Database.Statement;
    set: Database.Statement;
    getAll: Database.Statement;
  };

  constructor(db: Database.Database) {
    this.stmts = {
      get: db.prepare(`SELECT value FROM settings WHERE user_id = ? AND key = ?`),
      set: db.prepare(`
        INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?)
        ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value
      `),
      getAll: db.prepare(`SELECT key, value FROM settings WHERE user_id = ?`),
    };
  }

  get(userId: number, key: string): string | null {
    const row = this.stmts.get.get(userId, key) as { value: string } | undefined;
    return row?.value ?? null;
  }

  set(userId: number, key: string, value: string): void {
    this.stmts.set.run(userId, key, value);
  }

  getAll(userId: number): Record<string, string> {
    const rows = this.stmts.getAll.all(userId) as { key: string; value: string }[];
    return Object.fromEntries(rows.map(r => [r.key, r.value]));
  }
}
