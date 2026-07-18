import Database from 'better-sqlite3';
import { Week, Lesson, DbTechnique } from '../../types/index.js';

function parseJsonFields(row: Record<string, unknown>, cols: string[]): Record<string, unknown> {
  const out = { ...row };
  for (const col of cols) {
    if (typeof out[col] === 'string') {
      try { out[col] = JSON.parse(out[col] as string); } catch { /* leave raw */ }
    }
  }
  return out;
}

export class CurriculumRepository {
  private readonly stmts: {
    getAllWeeks: Database.Statement;
    getWeekById: Database.Statement;
    getLessonsForWeek: Database.Statement;
    getLessonById: Database.Statement;
    getLessonByDay: Database.Statement;
    countLessons: Database.Statement;
    getAllTechniques: Database.Statement;
  };

  constructor(db: Database.Database) {
    this.stmts = {
      getAllWeeks:        db.prepare(`SELECT * FROM weeks ORDER BY week_number`),
      getWeekById:       db.prepare(`SELECT * FROM weeks WHERE id = ?`),
      getLessonsForWeek: db.prepare(`SELECT * FROM lessons WHERE week_id = ? ORDER BY day_of_week`),
      getLessonById:     db.prepare(`SELECT * FROM lessons WHERE id = ?`),
      getLessonByDay:    db.prepare(`SELECT * FROM lessons WHERE day_number = ?`),
      countLessons:      db.prepare(`SELECT COUNT(*) AS n FROM lessons`),
      getAllTechniques:   db.prepare(`SELECT * FROM techniques ORDER BY category, name`),
    };
  }

  getAllWeeks(): Week[] {
    return (this.stmts.getAllWeeks.all() as Record<string, unknown>[]).map(r =>
      parseJsonFields(r, ['goals_json']) as unknown as Week,
    );
  }

  getWeekById(id: number): Week | null {
    const row = this.stmts.getWeekById.get(id) as Record<string, unknown> | undefined;
    return row ? parseJsonFields(row, ['goals_json']) as unknown as Week : null;
  }

  getLessonsForWeek(weekId: number): Lesson[] {
    return (this.stmts.getLessonsForWeek.all(weekId) as Record<string, unknown>[]).map(r =>
      parseJsonFields(r, ['warmup_json', 'technique_json', 'theory_json', 'application_json']) as unknown as Lesson,
    );
  }

  getLessonById(id: number): Lesson | null {
    const row = this.stmts.getLessonById.get(id) as Record<string, unknown> | undefined;
    if (!row) return null;
    const lesson = parseJsonFields(row, ['warmup_json', 'technique_json', 'theory_json', 'application_json']) as unknown as Lesson;
    lesson.week = this.getWeekById(lesson.week_id) ?? undefined;
    return lesson;
  }

  getLessonByDay(n: number): Lesson | null {
    const row = this.stmts.getLessonByDay.get(n) as { id: number } | undefined;
    return row ? this.getLessonById(row.id) : null;
  }

  countLessons(): number {
    return (this.stmts.countLessons.get() as { n: number }).n;
  }

  getAllTechniques(): DbTechnique[] {
    return this.stmts.getAllTechniques.all() as DbTechnique[];
  }
}
