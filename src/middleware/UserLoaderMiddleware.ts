import { Middleware } from 'koa';
import { UserRepository } from '../db/repositories/UserRepository.js';

export class UserLoaderMiddleware {
  constructor(private readonly userRepo: UserRepository) {}

  handle(): Middleware {
    return async (ctx, next) => {
      const userId = ctx.session?.userId;
      if (userId) {
        const user = this.userRepo.findById(userId);
        if (user) {
          ctx.state.user = user;
        } else {
          // Session references a deleted/missing user — clear it
          ctx.session = null as unknown as typeof ctx.session;
        }
      }
      await next();
    };
  }
}
