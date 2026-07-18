import path from 'path';
import fs from 'fs';
import Handlebars from 'handlebars';
import { Middleware } from 'koa';

export class LayoutMiddleware {
  private readonly layoutTmpl: HandlebarsTemplateDelegate;

  constructor() {
    const layoutPath = path.join(__dirname, '../../views/layouts/main.hbs');
    const layoutSrc  = fs.readFileSync(layoutPath, 'utf8');
    this.layoutTmpl  = Handlebars.compile(layoutSrc);
  }

  handle(): Middleware {
    const tmpl = this.layoutTmpl;
    return async (ctx, next) => {
      const origRender = ctx.render;
      ctx.render = async function wrappedRender(view: string, locals: Record<string, unknown> = {}) {
        await origRender.call(ctx, view, locals);
        const fragment = typeof ctx.body === 'string' ? ctx.body : '';
        ctx.body = tmpl({
          ...ctx.state,
          ...locals,
          body: new Handlebars.SafeString(fragment),
        });
      };
      await next();
    };
  }
}
