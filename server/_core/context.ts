import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema.js";
import { parse as parseCookieHeader } from "cookie";
import { ORGANIZATION_COOKIE_NAME } from "../../shared/const.js";
import { getOrganizationContext, type OrganizationContext } from "../organizations.js";
import { sdk } from "./sdk.js";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  organization: OrganizationContext | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;
  let organization: OrganizationContext | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
    const cookies = parseCookieHeader(opts.req.headers.cookie ?? "");
    const requestedId = Number(cookies[ORGANIZATION_COOKIE_NAME]);
    organization = await getOrganizationContext(user.id, Number.isInteger(requestedId) && requestedId > 0 ? requestedId : null);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    organization,
  };
}

