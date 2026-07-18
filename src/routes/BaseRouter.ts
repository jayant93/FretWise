import Router from '@koa/router';

export abstract class BaseRouter {
  constructor(protected readonly router: Router) {}

  abstract register(): void;
}
