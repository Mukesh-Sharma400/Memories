const RELATIVE = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/* How long ago something was, such as "2 days ago" */
export const timeAgo = (date) => {
  const seconds = (Date.now() - new Date(date)) / 1000;
  const unit = UNITS.find(([, length]) => seconds >= length);
  if (!unit) return "just now";
  return RELATIVE.format(-Math.floor(seconds / unit[1]), unit[0]);
};

/* "2022-12-31" as "31 December 2022" */
export const formatDay = (day) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export const plural = (count, word) =>
  `${count} ${count === 1 ? word : `${word}s`}`;
