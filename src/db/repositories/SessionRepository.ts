import Database from 'better-sqlite3';
import { PracticeSession, UserStats, SessionRangeRow, LogSessionDto } from '../../types/index.js';

export class SessionRepository {
  private readonly stmts: {
    insert: Database.Statement;
    getRecent: Database.Statement;
    getInRange: Database.Statement;
    getCompletedLessonIds: Database.Statement;
    getStats: Database.Statement;
    getByLesson: Database.Statement;
  };

  constructor(db: Database.Database) {
    this.stmts = {
      insert: db.prepare(`
        INSERT INTO practice_sessions
          (user_id, lesson_id, practiced_on, duration_minutes, bpm_achieved,
           self_rating, techniques_json, notes, completed)
        VALUES
          (@user_id, @lesson_id, @practiced_on, @duration_minutes, @bpm_achieved,
           @self_rating, @techniques_json, @notes, @completed)
      `),
      getRecent: db.prepare(`
        SELECT ps.*, l.title AS lesson_title, l.day_number AS lesson_day
        FROM practice_sessions ps
        LEFT JOIN lessons l ON l.id = ps.lesson_id
        WHERE ps.user_id = ?
        ORDER BY ps.practiced_on DESC, ps.created_at DESC
        LIMIT ?
      `),
      getInRange: db.prepare(`
        SELECT practiced_on,
               SUM(duration_minutes) AS total_minutes,
               COUNT(*)              AS session_count
        FROM practice_sessions
        WHERE user_id = ? AND practiced_on BETWEEN ? AND ?
        GROUP BY practiced_on
        ORDER BY practiced_on
      `),
      getCompletedLessonIds: db.prepare(`
        SELECT DISTINCT lesson_id FROM practice_sessions
        WHERE user_id = ? AND completed = 1 AND lesson_id IS NOT NULL
      `),
      getStats: db.prepare(`
        SELECT
          COUNT(*)                             AS total_sessions,
          COALESCE(SUM(duration_minutes), 0)  AS total_minutes,
          COALESCE(AVG(self_rating), 0)       AS avg_rating,
          COALESCE(MAX(bpm_achieved), 0)      AS peak_bpm
        FROM practice_sessions
        WHERE user_id = ?
      `),
      getByLesson: db.prepare(`
        SELECT * FROM practice_sessions
        WHERE user_id = ? AND lesson_id = ?
        ORDER BY created_at DESC
      `),
    };
  }

  log(payload: LogSessionDto, userId: number): Database.RunResult {
    return this.stmts.insert.run({
      user_id:          userId,
      lesson_id:        payload.lesson_id ?? null,
      practiced_on:     payload.practiced_on ?? new Date().toISOString().slice(0, 10),
      duration_minutes: payload.duration_minutes,
      bpm_achieved:     payload.bpm_achieved ?? null,
      self_rating:      payload.self_rating ?? null,
      techniques_json:  JSON.stringify(payload.techniques ?? []),
      notes:            payload.notes ?? null,
      completed:        payload.completed !== false ? 1 : 0,
    });
  }

  getRecent(userId: number, limit = 20): PracticeSession[] {
    return (this.stmts.getRecent.all(userId, limit) as PracticeSession[]).map(r => ({
      ...r,
      techniques: JSON.parse(r.techniques_json || '[]') as string[],
    }));
  }

  getInRange(userId: number, fromISO: string, toISO: string): SessionRangeRow[] {
    return this.stmts.getInRange.all(userId, fromISO, toISO) as SessionRangeRow[];
  }

  getCompletedLessonIds(userId: number): Set<number> {
    const rows = this.stmts.getCompletedLessonIds.all(userId) as { lesson_id: number }[];
    return new Set(rows.map(r => r.lesson_id));
  }

  getStats(userId: number): UserStats {
    return this.stmts.getStats.get(userId) as UserStats;
  }

  getByLesson(userId: number, lessonId: number): PracticeSession[] {
    return (this.stmts.getByLesson.all(userId, lessonId) as PracticeSession[]).map(r => ({
      ...r,
      techniques: JSON.parse(r.techniques_json || '[]') as string[],
    }));
  }
}
