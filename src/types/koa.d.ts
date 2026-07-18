import { User, NavItem } from './index.js';

// Augment Koa's DefaultState so ctx.state is typed everywhere
declare module 'koa' {
  interface DefaultState {
    user?: User;
    appName: string;
    currentPath: string;
    nav: NavItem[];
  }
}

// Augment koa-session's Session so ctx.session.userId is typed
declare module 'koa-session' {
  interface Session {
    userId?: number;
  }
}
