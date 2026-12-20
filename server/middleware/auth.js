import jwt from "jsonwebtoken";
import { HttpError } from "./errors.js";

/* Sets req.userId if the request has a valid token */
export const readUser = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      req.userId = jwt.verify(token, process.env.SECRET_KEY, {
        algorithms: ["HS256"],
      }).id;
    } catch {
      // An expired or false token counts as not being logged in.
    }
  }
  next();
};

export const requireUser = (req, res, next) => {
  if (!req.userId) throw new HttpError(401, "Log in to do this.");
  next();
};
