import { Middleware } from 'koa';
import { NavItem } from '../types/index.js';

const NAV: NavItem[] = [
  { href: '/',           label: 'Today' },
  { href: '/curriculum', label: 'Curriculum' },
  { href: '/practice',   label: 'Practice room' },
  { href: '/history',    label: 'History' },
  { href: '/settings',   label: 'Settings' },
];

export class GlobalsMiddleware {
  handle(): Middleware {
    return async (ctx, next) => {
      ctx.state.appName     = 'fretwise';
      ctx.state.currentPath = ctx.path;
      ctx.state.nav         = NAV;
      await next();
    };
  }
}
