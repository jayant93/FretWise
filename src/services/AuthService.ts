import { Config } from '../config/Config.js';
import { UserRepository } from '../db/repositories/UserRepository.js';
import { User, GoogleProfile, GoogleTokenResponse } from '../types/index.js';

export class AuthService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly config: Config,
  ) {}

  buildGoogleAuthUrl(): string {
    const params = new URLSearchParams({
      client_id:     this.config.googleClientId,
      redirect_uri:  `${this.config.baseUrl}/auth/google/callback`,
      response_type: 'code',
      scope:         'openid email profile',
      access_type:   'online',
      prompt:        'select_account',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<string> {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    new URLSearchParams({
        code,
        client_id:     this.config.googleClientId,
        client_secret: this.config.googleClientSecret,
        redirect_uri:  `${this.config.baseUrl}/auth/google/callback`,
        grant_type:    'authorization_code',
      }),
    });
    const tokens = await res.json() as GoogleTokenResponse;
    if (!tokens.access_token) {
      throw new Error(`Token exchange failed: ${tokens.error_description ?? tokens.error ?? 'unknown'}`);
    }
    return tokens.access_token;
  }

  async fetchProfile(accessToken: string): Promise<GoogleProfile> {
    const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const profile = await res.json() as Partial<GoogleProfile & { id?: string }>;
    if (!profile.id) {
      throw new Error('Google profile fetch returned no id');
    }
    return {
      id:      profile.id,
      email:   profile.email ?? '',
      name:    profile.name ?? '',
      picture: profile.picture ?? null,
    };
  }

  handleCallback(profile: GoogleProfile): User {
    return this.userRepo.findOrCreate({
      googleId:    profile.id,
      email:       profile.email,
      displayName: profile.name,
      avatarUrl:   profile.picture,
    });
  }
}
