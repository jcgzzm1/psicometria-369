import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies.js";
import { systemRouter } from "./_core/systemRouter.js";
import { publicProcedure, router } from "./_core/trpc.js";
import { psychometricsRouter } from "./routers/psychometrics.js";
import { organizationsRouter } from "./routers/organizations.js";
import { listOrganizationsForUser } from "./organizations.js";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(async opts => opts.ctx.user ? {
      ...opts.ctx.user,
      organization: opts.ctx.organization,
      organizations: await listOrganizationsForUser(opts.ctx.user.id),
    } : null),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  psychometrics: psychometricsRouter,
  organizations: organizationsRouter,

});

export type AppRouter = typeof appRouter;

