import { SessionRepository } from '../db/repositories/SessionRepository.js';
import { PracticeSession, UserStats, Streak, HeatCell, SessionRangeRow, LogSessionDto } from '../types/index.js';

export class PracticeService {
  constructor(private readonly sessionRepo: SessionRepository) {}

  log(payload: LogSessionDto, userId: number): { id: number } {
    const result = this.sessionRepo.log(payload, userId);
    return { id: result.lastInsertRowid as number };
  }

  getRecent(userId: number, limit = 20): PracticeSession[] {
    return this.sessionRepo.getRecent(userId, limit);
  }

  getStats(userId: number): UserStats {
    return this.sessionRepo.getStats(userId);
  }

  getCompletedLessonIds(userId: number): Set<number> {
    return this.sessionRepo.getCompletedLessonIds(userId);
  }

  getByLesson(userId: number, lessonId: number): PracticeSession[] {
    return this.sessionRepo.getByLesson(userId, lessonId);
  }

  getStreak(userId: number): Streak {
    const today  = new Date();
    const toISO  = (d: Date) => d.toISOString().slice(0, 10);
    const from   = new Date(today);
    from.setDate(today.getDate() - 400);
    const rows = this.sessionRepo.getInRange(userId, toISO(from), toISO(today));
    const days = new Set(rows.map((r: SessionRangeRow) => r.practiced_on));

    let current = 0;
    const cursor = new Date(today);
    while (days.has(toISO(cursor))) {
      current++;
      cursor.setDate(cursor.getDate() - 1);
    }

    let longest = 0, running = 0;
    let prev: string | null = null;
    for (const iso of [...days].sort()) {
      if (prev !== null) {
        const gap = Math.round((new Date(iso).getTime() - new Date(prev).getTime()) / 86_400_000);
        running = (gap === 1) ? running + 1 : 1;
      } else {
        running = 1;
      }
      longest = Math.max(longest, running);
      prev = iso;
    }

    return { current, longest, total_days: days.size };
  }

  buildHeatmap(userId: number, daysBack: number): HeatCell[] {
    const today  = new Date();
    const from   = new Date(today);
    from.setDate(today.getDate() - (daysBack - 1));
    const toISO  = (d: Date) => d.toISOString().slice(0, 10);
    const rows   = this.sessionRepo.getInRange(userId, toISO(from), toISO(today));
    const map    = Object.fromEntries(rows.map(r => [r.practiced_on, r.total_minutes]));
    const cells: HeatCell[] = [];
    for (let i = 0; i < daysBack; i++) {
      const d = new Date(from);
      d.setDate(from.getDate() + i);
      const key = toISO(d);
      cells.push({ date: key, minutes: map[key] ?? 0 });
    }
    return cells;
  }
}
