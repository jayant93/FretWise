import 'dotenv/config';

export class Config {
  private static instance: Config;

  readonly googleClientId: string;
  readonly googleClientSecret: string;
  readonly sessionSecret: string;
  readonly baseUrl: string;
  readonly nodeEnv: string;
  readonly port: number;
  readonly dbPath: string;

  private constructor() {
    this.googleClientId     = this.require('GOOGLE_CLIENT_ID');
    this.googleClientSecret = this.require('GOOGLE_CLIENT_SECRET');
    this.sessionSecret      = process.env.SESSION_SECRET ?? 'fretwise-dev-secret-change-in-production';
    this.baseUrl            = process.env.BASE_URL        ?? 'http://localhost:3000';
    this.nodeEnv            = process.env.NODE_ENV        ?? 'development';
    this.port               = parseInt(process.env.PORT   ?? '3000', 10);
    this.dbPath             = process.env.DB_PATH         ?? '';
  }

  static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  private require(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
  }
}
