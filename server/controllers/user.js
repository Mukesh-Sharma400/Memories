import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { HttpError } from "../middleware/errors.js";
import User from "../models/user.js";
import { readGoogleLogin } from "../services/google.js";
import { readText } from "../services/input.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// bcrypt ignores everything after this.
const MAX_PASSWORD_BYTES = 72;
// Compared when there is no password to check, so every case takes as long.
const NO_PASSWORD = bcrypt.hashSync("no password", 12);

const toSession = ({ id, name }) => ({
  user: { id, name },
  token: jwt.sign({ id }, process.env.SECRET_KEY, { expiresIn: "7d" }),
});

export const signup = async (req, res) => {
  const name = readText(req.body?.name, "Your name", { min: 1, max: 60 });
  const email = readText(req.body.email, "Your email", { min: 1, max: 254 });
  if (!EMAIL.test(email)) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  const { password } = req.body;
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(400, "Your password needs at least 8 characters.");
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw new HttpError(400, "Your password is too long.");
  }

  const taken = new HttpError(
    409,
    "There is already an account with this email."
  );
  if (await findByEmail(email)) throw taken;
  try {
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: await bcrypt.hash(password, 12),
    });
    res.status(201).json(toSession(user));
  } catch (error) {
    throw error.code === 11000 ? taken : error;
  }
};

export const signin = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "Enter your email and password.");
  }
  const user = await findByEmail(email.trim());
  if (!(await hasPassword(user, password))) {
    throw new HttpError(401, "That email or password isn't right.");
  }
  res.json(toSession(user));
};

/* Logs in with Google, and makes an account the first time */
export const googleSignin = async (req, res) => {
  const { credential, password } = req.body ?? {};
  const { googleId, email, name } = await readGoogleLogin(credential);

  const known = await User.findOne({ googleId });
  if (known) return res.json(toSession(known));

  const user = await findByEmail(email);
  if (!user)
    return res
      .status(201)
      .json(toSession(await createGoogleUser({ googleId, email, name })));

  // Emails aren't confirmed when people sign up with a password, so someone
  // else may have made this account. Only its password proves whose it is.
  if (user.googleId) {
    throw new HttpError(
      403,
      "This email is connected to another Google account."
    );
  }
  if (password === undefined) {
    throw new HttpError(409, "There is already an account with this email.");
  }
  if (typeof password !== "string" || !(await hasPassword(user, password))) {
    throw new HttpError(401, "That password isn't right.");
  }
  user.googleId = googleId;
  await user.save();
  res.json(toSession(user));
};

const createGoogleUser = async (fields) => {
  try {
    return await User.create(fields);
  } catch (error) {
    // Two logins at once: the other one has just made the account.
    const user =
      error.code === 11000 &&
      (await User.findOne({ googleId: fields.googleId }));
    if (user) return user;
    throw error;
  }
};

const hasPassword = async (user, password) => {
  const matches = await bcrypt.compare(password, user?.password ?? NO_PASSWORD);
  return Boolean(user?.password) && matches;
};

// Older accounts were saved with the email as it was typed, so if there is no
// exact match, look again without minding capitals.
const findByEmail = async (email) =>
  (await User.findOne({ email: { $in: [email, email.toLowerCase()] } })) ??
  (await User.findOne({ email }).collation({ locale: "en", strength: 2 }));
