import { HttpError } from "../middleware/errors.js";

const MAX_BYTES = 5 * 1024 * 1024;
// SVG is left out on purpose, since it can contain scripts.
const DATA_URL = /^data:(image\/(?:jpeg|jpg|png|webp|gif|avif));base64,/;

/* { type, bytes } of a photo stored as a data URL, or null */
export const decodePhoto = (dataUrl) => {
  const match = DATA_URL.exec(dataUrl);
  if (!match) return null;
  const bytes = Buffer.from(dataUrl.slice(match[0].length), "base64");
  return bytes.length ? { type: match[1], bytes } : null;
};

/* The photo of a new or edited post, checked before it is stored */
export const readPhoto = (value) => {
  if (!value) return "";
  const photo = typeof value === "string" && decodePhoto(value);
  if (!photo) throw new HttpError(400, "That file isn't a supported photo.");
  if (photo.bytes.length > MAX_BYTES) {
    throw new HttpError(413, "That photo is too large.");
  }
  return value;
};
