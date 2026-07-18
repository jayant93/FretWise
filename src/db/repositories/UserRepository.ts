import Database from 'better-sqlite3';
import { User, CreateUserDto } from '../../types/index.js';

export class UserRepository {
  private readonly stmts: {
    findById: Database.Statement;
    findByGoogleId: Database.Statement;
    insert: Database.Statement;
    updateLastSeen: Database.Statement;
    insertDefaultSettings: Database.Statement;
  };

  constructor(private readonly db: Database.Database) {
    this.stmts = {
      findById: db.prepare(`SELECT * FROM users WHERE id = ?`),
      findByGoogleId: db.prepare(`SELECT * FROM users WHERE google_id = ?`),
      insert: db.prepare(`
        INSERT INTO users (google_id, email, display_name, avatar_url)
        VALUES (@google_id, @email, @display_name, @avatar_url)
      `),
      updateLastSeen: db.prepare(`
        UPDATE users SET last_seen_at = datetime('now'), email = @email,
          display_name = @display_name, avatar_url = @avatar_url
        WHERE id = @id
      `),
      insertDefaultSettings: db.prepare(`
        INSERT OR IGNORE INTO settings (user_id, key, value) VALUES
          (?, 'tuning',       'E-A-D-G-B-E'),
          (?, 'handedness',   'right'),
          (?, 'target_genre', 'blues-rock'),
          (?, 'start_date',   date('now'))
      `),
    };
  }

  findById(id: number): User | null {
    return (this.stmts.findById.get(id) as User) ?? null;
  }

  findByGoogleId(googleId: string): User | null {
    return (this.stmts.findByGoogleId.get(googleId) as User) ?? null;
  }

  findOrCreate(dto: CreateUserDto): User {
    const existing = this.findByGoogleId(dto.googleId);
    if (existing) {
      this.stmts.updateLastSeen.run({
        id: existing.id,
        email: dto.email,
        display_name: dto.displayName,
        avatar_url: dto.avatarUrl,
      });
      return this.findById(existing.id)!;
    }

    const result = this.stmts.insert.run({
      google_id: dto.googleId,
      email: dto.email,
      display_name: dto.displayName,
      avatar_url: dto.avatarUrl,
    });
    const uid = result.lastInsertRowid as number;
    this.stmts.insertDefaultSettings.run(uid, uid, uid, uid);
    return this.findById(uid)!;
  }
}
