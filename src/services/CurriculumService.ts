import { CurriculumRepository } from '../db/repositories/CurriculumRepository.js';
import { SettingsRepository } from '../db/repositories/SettingsRepository.js';
import { Week, Lesson, DbTechnique } from '../types/index.js';

export class CurriculumService {
  constructor(
    private readonly curriculumRepo: CurriculumRepository,
    private readonly settingsRepo: SettingsRepository,
  ) {}

  getAllWeeks(): Week[] {
    return this.curriculumRepo.getAllWeeks();
  }

  getLessonsForWeek(weekId: number): Lesson[] {
    return this.curriculumRepo.getLessonsForWeek(weekId);
  }

  getLessonById(id: number): Lesson | null {
    return this.curriculumRepo.getLessonById(id);
  }

  getLessonByDay(n: number): Lesson | null {
    return this.curriculumRepo.getLessonByDay(n);
  }

  countLessons(): number {
    return this.curriculumRepo.countLessons();
  }

  getAllTechniques(): DbTechnique[] {
    return this.curriculumRepo.getAllTechniques();
  }

  getTodaysLesson(userId: number): Lesson | null {
    const startDateValue = this.settingsRepo.get(userId, 'start_date');
    if (!startDateValue) return null;
    const startDate   = new Date(startDateValue);
    const today       = new Date();
    const dayIndex    = Math.floor((today.getTime() - startDate.getTime()) / 86_400_000);
    const weeksElapsed = Math.floor(dayIndex / 7);
    const dow         = ((today.getDay() + 6) % 7) + 1; // Mon=1..Sun=7
    const dayNumber   = weeksElapsed * 5 + Math.min(dow, 5);
    const total       = this.countLessons();
    return this.getLessonByDay(Math.max(1, Math.min(dayNumber, total)));
  }
}
