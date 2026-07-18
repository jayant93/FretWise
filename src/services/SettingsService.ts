import { SettingsRepository } from '../db/repositories/SettingsRepository.js';

export class SettingsService {
  constructor(private readonly settingsRepo: SettingsRepository) {}

  get(userId: number, key: string): string | null {
    return this.settingsRepo.get(userId, key);
  }

  set(userId: number, key: string, value: string): void {
    this.settingsRepo.set(userId, key, value);
  }

  getAll(userId: number): Record<string, string> {
    return this.settingsRepo.getAll(userId);
  }

  setMany(userId: number, data: Record<string, string>): void {
    for (const [key, value] of Object.entries(data)) {
      this.settingsRepo.set(userId, key, value);
    }
  }
}
