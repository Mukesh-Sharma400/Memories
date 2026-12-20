import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { HttpError } from "../middleware/errors.js";
import User from "../models/user.js";
import { readText } from "../services/input.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// bcrypt ignores everything after this.
const MAX_PASSWORD_BYTES = 72;
// Compared when there is no such user, so both cases take as long.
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
  const isCorrect = await bcrypt.compare(
    password,
    user?.password ?? NO_PASSWORD
  );
  if (!user || !isCorrect) {
    throw new HttpError(401, "That email or password isn't right.");
  }
  res.json(toSession(user));
};

// Older accounts were saved with the email as it was typed.
const findByEmail = (email) =>
  User.findOne({ email: { $in: [email, email.toLowerCase()] } });
