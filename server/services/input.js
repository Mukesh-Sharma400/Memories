import { isValidObjectId } from "mongoose";
import { HttpError } from "../middleware/errors.js";

/* Trimmed text of a limited length */
export const readText = (value, label, { max, min = 0 }) => {
  const text = typeof value === "string" ? value.trim() : "";
  if (min && !text) throw new HttpError(400, `${label} is required.`);
  if (text.length < min) {
    throw new HttpError(400, `${label} needs at least ${min} characters.`);
  }
  if (text.length > max) {
    throw new HttpError(400, `${label} can have up to ${max} characters.`);
  }
  return text;
};

export const readId = (value) => {
  if (!isValidObjectId(value)) throw new HttpError(404, "Memory not found.");
  return value;
};

export const readTags = (value) => {
  if (!Array.isArray(value)) return [];
  const tags = value
    .filter((tag) => typeof tag === "string")
    .map((tag) =>
      tag
        .replace(/^[\s#]+/, "")
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
  const unique = [...new Set(tags)];
  if (unique.length > 10) throw new HttpError(400, "Use up to 10 tags.");
  if (unique.some((tag) => tag.length > 30)) {
    throw new HttpError(400, "A tag can have up to 30 characters.");
  }
  return unique;
};

/* A day as "2022-12-31", or nothing */
export const readDay = (value) => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00Z`);
  if (isNaN(date) || date.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, "That date isn't valid.");
  }
  // It may already be tomorrow where the user is.
  if (date > Date.now() + 24 * 60 * 60 * 1000) {
    throw new HttpError(400, "The date can't be in the future.");
  }
  return value;
};
