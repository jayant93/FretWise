import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';
import { WEEKS, TECHNIQUES, buildLessons, WeekDefinition, TechniqueRow, LessonRow } from './content/curriculum.js';

const DB_PATH     = path.join(__dirname, '../db/fretwise.sqlite');
const SCHEMA_PATH = path.join(__dirname, '../db/schema.sql');

const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

const clear = db.transaction(() => {
  db.prepare('DELETE FROM technique_progress').run();
  db.prepare('DELETE FROM practice_sessions').run();
  db.prepare('DELETE FROM settings').run();
  db.prepare('DELETE FROM lessons').run();
  db.prepare('DELETE FROM weeks').run();
  db.prepare('DELETE FROM techniques').run();
  // Users are preserved across seeds so practice history isn't lost.
});

const insertWeeks = db.transaction((weeks: WeekDefinition[]) => {
  const stmt = db.prepare(`
    INSERT INTO weeks (id, week_number, month, phase, title, theme, description, goals_json)
    VALUES (@id, @week_number, @month, @phase, @title, @theme, @description, @goals_json)
  `);
  for (const w of weeks) {
    stmt.run({
      id:          w.n,
      week_number: w.n,
      month:       w.month,
      phase:       w.phase,
      title:       w.title,
      theme:       w.theme,
      description: w.description,
      goals_json:  JSON.stringify(w.goals),
    });
  }
});

const insertLessons = db.transaction((lessons: LessonRow[]) => {
  const stmt = db.prepare(`
    INSERT INTO lessons
      (week_id, day_number, day_of_week, title, focus,
       warmup_json, technique_json, theory_json, application_json, duration_minutes)
    VALUES
      (@week_id, @day_number, @day_of_week, @title, @focus,
       @warmup_json, @technique_json, @theory_json, @application_json, @duration_minutes)
  `);
  for (const l of lessons) {
    stmt.run({
      week_id:          l.week_number,
      day_number:       l.day_number,
      day_of_week:      l.day_of_week,
      title:            l.title,
      focus:            l.focus,
      warmup_json:      l.warmup_json,
      technique_json:   l.technique_json,
      theory_json:      l.theory_json,
      application_json: l.application_json,
      duration_minutes: l.duration_minutes,
    });
  }
});

const insertTechniques = db.transaction((techs: TechniqueRow[]) => {
  const stmt = db.prepare(`
    INSERT INTO techniques (slug, name, category, description)
    VALUES (@slug, @name, @category, @description)
  `);
  for (const t of techs) stmt.run(t);
});

clear();
insertWeeks(WEEKS);
insertLessons(buildLessons());
insertTechniques(TECHNIQUES);

const counts = {
  weeks:      (db.prepare('SELECT COUNT(*) AS n FROM weeks').get()      as { n: number }).n,
  lessons:    (db.prepare('SELECT COUNT(*) AS n FROM lessons').get()    as { n: number }).n,
  techniques: (db.prepare('SELECT COUNT(*) AS n FROM techniques').get() as { n: number }).n,
};

console.log('✓ fretwise seeded');
console.log(`  weeks:      ${counts.weeks}`);
console.log(`  lessons:    ${counts.lessons}`);
console.log(`  techniques: ${counts.techniques}`);

db.close();
