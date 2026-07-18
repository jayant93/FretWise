import Router from '@koa/router';
import { Middleware } from 'koa';
import { BaseRouter } from './BaseRouter.js';
import { PracticeService } from '../services/PracticeService.js';
import { CurriculumService } from '../services/CurriculumService.js';
import { SettingsService } from '../services/SettingsService.js';
import { DashboardStats, LogSessionDto, Week, Lesson } from '../types/index.js';

interface WeekWithProgress extends Week {
  lessons: Lesson[];
  lessons_completed: number;
  lessons_total: number;
  progress_pct: number;
}

export class AppRouter extends BaseRouter {
  constructor(
    router: Router,
    private readonly requireAuth: Middleware,
    private readonly practiceService: PracticeService,
    private readonly curriculumService: CurriculumService,
    private readonly settingsService: SettingsService,
  ) {
    super(router);
  }

  register(): void {
    this.registerDashboard();
    this.registerCurriculum();
    this.registerLesson();
    this.registerPractice();
    this.registerHistory();
    this.registerSettings();
    this.registerApiSessions();
    this.registerApiStats();
  }

  private registerDashboard(): void {
    this.router.get('/', this.requireAuth, async (ctx) => {
      const uid           = ctx.state.user!.id;
      const lesson        = this.curriculumService.getTodaysLesson(uid);
      const streak        = this.practiceService.getStreak(uid);
      const rawStats      = this.practiceService.getStats(uid);
      const recent        = this.practiceService.getRecent(uid, 5);
      const completedIds  = this.practiceService.getCompletedLessonIds(uid);
      const totalLessons  = this.curriculumService.countLessons();
      const isCompleted   = lesson ? completedIds.has(lesson.id) : false;
      const heatmap       = this.practiceService.buildHeatmap(uid, 90);

      const stats: DashboardStats = {
        ...rawStats,
        total_hours:     Math.round((rawStats.total_minutes / 60) * 10) / 10,
        completion_pct:  Math.round((completedIds.size / totalLessons) * 100),
        completed_count: completedIds.size,
        total_lessons:   totalLessons,
      };

      await ctx.render('dashboard', {
        title: 'Today',
        lesson, isCompleted, streak, stats, recent, heatmap,
        heatmapJSON: JSON.stringify(heatmap),
      });
    });
  }

  private registerCurriculum(): void {
    this.router.get('/curriculum', this.requireAuth, async (ctx) => {
      const uid          = ctx.state.user!.id;
      const weeks        = this.curriculumService.getAllWeeks();
      const completedIds = this.practiceService.getCompletedLessonIds(uid);

      const monthTitles: Record<number, string> = {
        1: 'Foundation',
        2: 'Rhythm & first pentatonic',
        3: 'Barre chords & blues',
        4: 'Lead techniques',
        5: 'Theory deep dive',
        6: 'Improvisation & application',
      };

      const monthsMap: Record<number, { month: number; weeks: WeekWithProgress[] }> = {};
      for (const week of weeks) {
        const lessons          = this.curriculumService.getLessonsForWeek(week.id);
        const lessonsCompleted = lessons.filter(l => completedIds.has(l.id)).length;
        const enriched: WeekWithProgress = {
          ...week,
          lessons,
          lessons_completed: lessonsCompleted,
          lessons_total:     lessons.length,
          progress_pct:      lessons.length
            ? Math.round((lessonsCompleted / lessons.length) * 100) : 0,
        };
        if (!monthsMap[week.month]) monthsMap[week.month] = { month: week.month, weeks: [] };
        monthsMap[week.month].weeks.push(enriched);
      }

      const months = Object.values(monthsMap)
        .sort((a, b) => a.month - b.month)
        .map(m => ({ ...m, title: monthTitles[m.month] }));

      await ctx.render('curriculum', { title: 'Curriculum', months });
    });
  }

  private registerLesson(): void {
    this.router.get('/lesson/:day', this.requireAuth, async (ctx) => {
      const uid    = ctx.state.user!.id;
      const day    = parseInt(ctx.params['day'] ?? '0', 10);
      const lesson = this.curriculumService.getLessonByDay(day);
      if (!lesson) {
        ctx.status = 404;
        await ctx.render('error', { title: 'Not found', message: `No lesson for day ${day}`, code: 404 });
        return;
      }

      const completedIds      = this.practiceService.getCompletedLessonIds(uid);
      const total             = this.curriculumService.countLessons();
      const sessionsForLesson = this.practiceService.getByLesson(uid, lesson.id);

      await ctx.render('lesson', {
        title:       `Day ${day}: ${lesson.title}`,
        lesson,
        isCompleted: completedIds.has(lesson.id),
        hasPrev:     day > 1,
        hasNext:     day < total,
        prevDay:     day - 1,
        nextDay:     day + 1,
        sessionsForLesson,
        techniques:  this.curriculumService.getAllTechniques(),
      });
    });
  }

  private registerPractice(): void {
    this.router.get('/practice', this.requireAuth, async (ctx) => {
      const uid      = ctx.state.user!.id;
      const settings = this.settingsService.getAll(uid);
      const lesson   = this.curriculumService.getTodaysLesson(uid);
      await ctx.render('practice', {
        title: 'Practice room',
        lesson, settings,
        techniques: this.curriculumService.getAllTechniques(),
      });
    });
  }

  private registerHistory(): void {
    this.router.get('/history', this.requireAuth, async (ctx) => {
      const uid      = ctx.state.user!.id;
      const sessions = this.practiceService.getRecent(uid, 100);
      const streak   = this.practiceService.getStreak(uid);
      const rawStats = this.practiceService.getStats(uid);
      const heatmap  = this.practiceService.buildHeatmap(uid, 365);

      await ctx.render('history', {
        title: 'History',
        sessions, streak,
        stats: { ...rawStats, total_hours: Math.round((rawStats.total_minutes / 60) * 10) / 10 },
        heatmap,
        heatmapJSON: JSON.stringify(heatmap),
      });
    });
  }

  private registerSettings(): void {
    this.router.get('/settings', this.requireAuth, async (ctx) => {
      const uid      = ctx.state.user!.id;
      const settings = this.settingsService.getAll(uid);
      await ctx.render('settings', { title: 'Settings', settings });
    });

    this.router.post('/settings', this.requireAuth, async (ctx) => {
      const uid  = ctx.state.user!.id;
      const body = (ctx.request.body ?? {}) as Record<string, string>;
      this.settingsService.setMany(uid, body);
      ctx.redirect('/settings');
    });
  }

  private registerApiSessions(): void {
    this.router.post('/api/sessions', this.requireAuth, async (ctx) => {
      const uid = ctx.state.user!.id;
      const b   = (ctx.request.body ?? {}) as Record<string, unknown>;
      const payload: LogSessionDto = {
        lesson_id:        b['lesson_id']        ? Number(b['lesson_id'])        : null,
        practiced_on:     typeof b['practiced_on'] === 'string' ? b['practiced_on'] : new Date().toISOString().slice(0, 10),
        duration_minutes: Number(b['duration_minutes']) || 0,
        bpm_achieved:     b['bpm_achieved']     ? Number(b['bpm_achieved'])     : null,
        self_rating:      b['self_rating']      ? Number(b['self_rating'])      : null,
        techniques:       Array.isArray(b['techniques']) ? b['techniques'] as string[]
                          : (typeof b['techniques'] === 'string'
                             ? (b['techniques'] as string).split(',').map(s => s.trim()).filter(Boolean)
                             : []),
        notes:     typeof b['notes'] === 'string' ? b['notes'] : null,
        completed: b['completed'] !== undefined ? Boolean(b['completed']) : true,
      };
      const result = this.practiceService.log(payload, uid);
      ctx.body = { ok: true, id: result.id };
    });
  }

  private registerApiStats(): void {
    this.router.get('/api/stats', this.requireAuth, async (ctx) => {
      const uid = ctx.state.user!.id;
      ctx.body  = {
        streak: this.practiceService.getStreak(uid),
        stats:  this.practiceService.getStats(uid),
      };
    });
  }
}
