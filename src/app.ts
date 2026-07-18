import path from 'path';
import Koa from 'koa';
import Router from '@koa/router';
import { default as session } from 'koa-session';
import bodyParser from 'koa-bodyparser';
import koaStatic from 'koa-static';
import views from 'koa-views';
import Handlebars from 'handlebars';

import { Config } from './config/Config.js';
import { DatabaseConnection } from './db/DatabaseConnection.js';
import { UserRepository } from './db/repositories/UserRepository.js';
import { SessionRepository } from './db/repositories/SessionRepository.js';
import { CurriculumRepository } from './db/repositories/CurriculumRepository.js';
import { SettingsRepository } from './db/repositories/SettingsRepository.js';
import { AuthService } from './services/AuthService.js';
import { PracticeService } from './services/PracticeService.js';
import { CurriculumService } from './services/CurriculumService.js';
import { SettingsService } from './services/SettingsService.js';
import { ErrorMiddleware } from './middleware/ErrorMiddleware.js';
import { UserLoaderMiddleware } from './middleware/UserLoaderMiddleware.js';
import { GlobalsMiddleware } from './middleware/GlobalsMiddleware.js';
import { AuthMiddleware } from './middleware/AuthMiddleware.js';
import { LayoutMiddleware } from './middleware/LayoutMiddleware.js';
import { AuthRouter } from './routes/AuthRouter.js';
import { AppRouter } from './routes/AppRouter.js';
import { registerHelpers } from './views/helpers.js';

export class AppFactory {
  static create(): Koa {
    const config = Config.getInstance();
    const db     = DatabaseConnection.getInstance(config.dbPath || undefined);

    // ── Repositories ──────────────────────────────────────────
    const userRepo       = new UserRepository(db);
    const sessionRepo    = new SessionRepository(db);
    const curriculumRepo = new CurriculumRepository(db);
    const settingsRepo   = new SettingsRepository(db);

    // ── Services ──────────────────────────────────────────────
    const authService       = new AuthService(userRepo, config);
    const practiceService   = new PracticeService(sessionRepo);
    const curriculumService = new CurriculumService(curriculumRepo, settingsRepo);
    const settingsService   = new SettingsService(settingsRepo);

    // ── Handlebars helpers ────────────────────────────────────
    registerHelpers(Handlebars);

    // ── Koa app ───────────────────────────────────────────────
    const app    = new Koa();
    const router = new Router();

    app.keys = [config.sessionSecret];

    // Middleware stack (order matters)
    app.use(new ErrorMiddleware().handle());
    app.use(bodyParser());
    app.use(koaStatic(path.join(__dirname, '../public')));
    app.use(session(
      { key: 'fw:sess', maxAge: 30 * 24 * 60 * 60 * 1000, secure: config.isProduction, httpOnly: true, sameSite: 'lax' },
      app,
    ));
    app.use(views(path.join(__dirname, '../views'), {
      map: { hbs: 'handlebars' },
      extension: 'hbs',
      options: {
        partials: {
          header:          'partials/header',
          footer:          'partials/footer',
          streakBadge:     'partials/streak-badge',
          fretboardWidget: 'partials/fretboard-widget',
          metronomeWidget: 'partials/metronome-widget',
          tunerWidget:     'partials/tuner-widget',
        },
        helpers: Handlebars.helpers,
      },
    }));
    app.use(new LayoutMiddleware().handle());
    app.use(new UserLoaderMiddleware(userRepo).handle());
    app.use(new GlobalsMiddleware().handle());

    // ── Routes ────────────────────────────────────────────────
    const authGuard = new AuthMiddleware().handle();
    new AuthRouter(router, authService).register();
    new AppRouter(router, authGuard, practiceService, curriculumService, settingsService).register();

    app.use(router.routes()).use(router.allowedMethods());

    return app;
  }
}
