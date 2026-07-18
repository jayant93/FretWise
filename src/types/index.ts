// ── Domain models ─────────────────────────────────────────────

export type Plan = 'free' | 'pro';

export interface User {
  id: number;
  google_id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  plan: Plan;
  created_at: string;
  last_seen_at: string;
}

export interface Week {
  id: number;
  week_number: number;
  month: number;
  phase: string;
  title: string;
  theme: string;
  description: string;
  goals_json: string;
  goals?: string[];
}

export interface Technique {
  name: string;
  drills: string[];
  bpm_start: number;
  bpm_target: number;
}

export interface Theory {
  topic: string;
  notes: string;
}

export interface Application {
  song_or_lick: string;
  key: string;
}

export interface Lesson {
  id: number;
  week_id: number;
  day_number: number;
  day_of_week: number;
  title: string;
  focus: string;
  warmup_json: string;
  technique_json: string;
  theory_json: string;
  application_json: string;
  duration_minutes: number;
  // Parsed fields (populated by repository)
  warmup?: string[];
  technique?: Technique;
  theory?: Theory;
  application?: Application;
  week?: Week;
}

export interface PracticeSession {
  id: number;
  user_id: number;
  lesson_id: number | null;
  practiced_on: string;
  duration_minutes: number;
  bpm_achieved: number | null;
  self_rating: number | null;
  techniques_json: string;
  notes: string | null;
  completed: number;
  created_at: string;
  // Joined fields
  lesson_title?: string;
  lesson_day?: number;
  // Parsed fields
  techniques?: string[];
}

export interface UserStats {
  total_sessions: number;
  total_minutes: number;
  avg_rating: number;
  peak_bpm: number;
}

export interface Streak {
  current: number;
  longest: number;
  total_days: number;
}

export interface HeatCell {
  date: string;
  minutes: number;
}

export interface SessionRangeRow {
  practiced_on: string;
  total_minutes: number;
  session_count: number;
}

export interface DbTechnique {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
}

// ── DTOs ──────────────────────────────────────────────────────

export interface CreateUserDto {
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface LogSessionDto {
  lesson_id?: number | null;
  practiced_on?: string;
  duration_minutes: number;
  bpm_achieved?: number | null;
  self_rating?: number | null;
  techniques?: string[];
  notes?: string | null;
  completed?: boolean;
}

export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  picture: string | null;
}

export interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

// ── View / template data ──────────────────────────────────────

export interface NavItem {
  href: string;
  label: string;
}

export interface DashboardStats extends UserStats {
  total_hours: number;
  completion_pct: number;
  completed_count: number;
  total_lessons: number;
}
