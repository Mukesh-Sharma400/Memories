import { OAuth2Client } from "google-auth-library";
import { HttpError } from "../middleware/errors.js";

const client = new OAuth2Client();

/* Checks with Google's keys that a login is real and was made for this site.
   Gives the person's { googleId, email, name }. */
export const readGoogleLogin = async (credential) => {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) throw new HttpError(503, "Google sign-in isn't set up.");
  if (typeof credential !== "string" || !credential) {
    throw new HttpError(400, "Invalid request.");
  }

  let person;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience,
    });
    person = ticket.getPayload();
  } catch {
    throw new HttpError(401, "Google sign-in didn't work. Try again.");
  }
  if (!person.email || person.email_verified !== true) {
    throw new HttpError(401, "Confirm your email with Google first.");
  }
  return {
    googleId: person.sub,
    email: person.email.toLowerCase(),
    name: person.name?.trim().slice(0, 60) || "Google user",
  };
};
