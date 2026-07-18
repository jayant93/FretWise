import Router from '@koa/router';
import { BaseRouter } from './BaseRouter.js';
import { AuthService } from '../services/AuthService.js';

export class AuthRouter extends BaseRouter {
  constructor(router: Router, private readonly authService: AuthService) {
    super(router);
  }

  register(): void {
    // ── Login page ────────────────────────────────────────────
    this.router.get('/login', async (ctx) => {
      if (ctx.state.user) { ctx.redirect('/'); return; }
      const error = ctx.query['error'] as string | undefined;
      await ctx.render('login', { title: 'Sign in to fretwise', error });
    });

    // ── Step 1: redirect to Google ────────────────────────────
    this.router.get('/auth/google', (ctx) => {
      ctx.redirect(this.authService.buildGoogleAuthUrl());
    });

    // ── Step 2: handle Google callback ────────────────────────
    this.router.get('/auth/google/callback', async (ctx) => {
      const { code, error } = ctx.query as Record<string, string | undefined>;

      if (error || !code) {
        console.error('Google OAuth error:', error ?? 'no code');
        ctx.redirect('/login?error=oauth');
        return;
      }

      let accessToken: string;
      try {
        accessToken = await this.authService.exchangeCode(code);
      } catch (err) {
        console.error('Token exchange failed:', (err as Error).message);
        ctx.redirect('/login?error=token');
        return;
      }

      let profile;
      try {
        profile = await this.authService.fetchProfile(accessToken);
      } catch (err) {
        console.error('Profile fetch failed:', (err as Error).message);
        ctx.redirect('/login?error=profile');
        return;
      }

      const user = this.authService.handleCallback(profile);
      ctx.session.userId = user.id;
      console.log(`Login: ${user.email} (id=${user.id})`);
      ctx.redirect('/');
    });

    // ── Logout ────────────────────────────────────────────────
    this.router.get('/logout', (ctx) => {
      ctx.session = null as unknown as typeof ctx.session;
      ctx.redirect('/login');
    });
  }
}
