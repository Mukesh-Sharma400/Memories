import { rateLimit } from "express-rate-limit";

const limit = (minutes, max, options) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many attempts. Wait a while and try again." },
    ...options,
  });

export const loginLimit = limit(15, 20, { skipSuccessfulRequests: true });
export const signupLimit = limit(60, 20);
export const writeLimit = limit(15, 100);
