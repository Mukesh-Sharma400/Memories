/* An error whose message can be shown to the user */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = () => {
  throw new HttpError(404, "Not found.");
};

// Express only treats this as an error handler if it takes four arguments.
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "That photo is too large." });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Invalid request." });
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong. Try again." });
};
