import { Middleware } from 'koa';

export class AuthMiddleware {
  handle(): Middleware {
    return async (ctx, next) => {
      if (!ctx.state.user) {
        ctx.redirect('/login');
        return;
      }
      await next();
    };
  }
}
