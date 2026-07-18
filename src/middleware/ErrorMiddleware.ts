import { Middleware } from 'koa';

export class ErrorMiddleware {
  handle(): Middleware {
    return async (ctx, next) => {
      const t0 = Date.now();
      try {
        await next();
        console.log(`${ctx.method} ${ctx.url} → ${ctx.status} (${Date.now() - t0}ms)`);
      } catch (err: unknown) {
        const httpErr = err as { status?: number; message?: string };
        ctx.status = httpErr.status ?? 500;
        console.error(`${ctx.method} ${ctx.url} → ${ctx.status}`, httpErr.message);
        const wantsHtml = ctx.accepts('html', 'json') === 'html';
        if (wantsHtml && ctx.render) {
          try {
            await ctx.render('error', {
              title:   `Error ${ctx.status}`,
              message: httpErr.message ?? 'Something went wrong.',
              code:    ctx.status,
            });
          } catch {
            ctx.body = `<h1>Error ${ctx.status}</h1><p>${httpErr.message}</p>`;
          }
        } else {
          ctx.body = { error: httpErr.message };
        }
      }
    };
  }
}
