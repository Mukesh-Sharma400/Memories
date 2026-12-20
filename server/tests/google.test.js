import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { beforeEach, mock, test } from "node:test";
import bcrypt from "bcryptjs";
import express from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";

process.env.SECRET_KEY = "test";
const { errorHandler } = await import("../middleware/errors.js");
const { googleSignin, signin } = await import("../controllers/user.js");
const { default: User } = await import("../models/user.js");

// Stands in for Google's keys, so the real check of each login still runs.
const makeKeys = () =>
  generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
const google = makeKeys();
mock.method(OAuth2Client.prototype, "getFederatedSignonCertsAsync", () => ({
  certs: { key: google.publicKey },
}));

// Stands in for the database.
let users;
const isSame = (a, b) => a.toLowerCase() === b.toLowerCase();
mock.method(User, "findOne", ({ googleId, email }) => {
  const find = async (matches) => users.find(matches);
  if (googleId) return find((user) => user.googleId === googleId);
  if (email.$in) return find((user) => email.$in.includes(user.email));
  return { collation: () => find((user) => isSame(user.email, email)) };
});
mock.method(User, "create", async (fields) => {
  const user = new User(fields);
  await user.validate();
  users.push(user);
  return user;
});
mock.method(User.prototype, "save", async () => {});

const app = express().use(express.json());
app.post("/google", googleSignin).post("/signin", signin).use(errorHandler);
const server = app.listen(0);
server.unref();

const send = async (path, body) => {
  const response = await fetch(
    `http://localhost:${server.address().port}${path}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Connection: "close" },
      body: JSON.stringify(body),
    }
  );
  return { status: response.status, body: await response.json() };
};

const ana = {
  sub: "101",
  email: "Ana@gmail.com",
  email_verified: true,
  name: "Ana",
};
const login = (changes, { key = google.privateKey, ...options } = {}) =>
  jwt.sign({ ...ana, ...changes }, key, {
    algorithm: "RS256",
    keyid: "key",
    audience: "our-site",
    issuer: "https://accounts.google.com",
    expiresIn: "1h",
    ...options,
  });

const addAna = async (email = "ana@gmail.com") => {
  const password = await bcrypt.hash("password1", 4);
  users.push(new User({ name: "Ana", email, password }));
};

beforeEach(() => {
  users = [];
  process.env.GOOGLE_CLIENT_ID = "our-site";
});

test("makes one account and finds it again, even with a new email", async () => {
  const first = await send("/google", { credential: login() });
  assert.equal(first.status, 201);
  assert.equal(first.body.user.name, "Ana");
  assert.equal(jwt.verify(first.body.token, "test").id, first.body.user.id);
  const again = await send("/google", {
    credential: login({ email: "new@gmail.com" }),
  });
  assert.equal(again.status, 200);
  assert.equal(again.body.user.id, first.body.user.id);
  assert.equal(users.length, 1);
});

test("refuses logins that aren't from Google or aren't for this site", async () => {
  const fakes = {
    "another key": login({}, { key: makeKeys().privateKey }),
    "another site": login({}, { audience: "other-site" }),
    "another issuer": login({}, { issuer: "https://example.com" }),
    expired: login({}, { expiresIn: "-1h" }),
    unsigned: jwt.sign(ana, "", { algorithm: "none" }),
    "our own token": jwt.sign({ id: "1" }, "test"),
    "unconfirmed email": login({ email_verified: false }),
    nonsense: "x".repeat(600),
  };
  for (const [name, credential] of Object.entries(fakes)) {
    assert.equal((await send("/google", { credential })).status, 401, name);
  }
  assert.equal((await send("/google", { credential: { a: 1 } })).status, 400);
  assert.equal((await send("/google", {})).status, 400);
  assert.equal(users.length, 0);
});

test("asks for the password before connecting an existing account", async () => {
  await addAna();
  const credential = login();
  assert.equal((await send("/google", { credential })).status, 409);
  for (const password of ["wrong", "", { $ne: 1 }, null]) {
    assert.equal((await send("/google", { credential, password })).status, 401);
  }
  assert.equal(users[0].googleId, undefined);

  const connected = await send("/google", {
    credential,
    password: "password1",
  });
  assert.equal(connected.status, 200);
  assert.equal(
    (await send("/google", { credential })).body.user.id,
    users[0].id
  );
  const withPassword = await send("/signin", {
    email: "ana@gmail.com",
    password: "password1",
  });
  assert.equal(withPassword.status, 200);
});

test("finds an older account saved with capitals in its email", async () => {
  await addAna("ANA@Gmail.com");
  assert.equal((await send("/google", { credential: login() })).status, 409);
  assert.equal(users.length, 1);
});

test("doesn't move an account to another Google account", async () => {
  await send("/google", { credential: login() });
  const other = await send("/google", {
    credential: login({ sub: "202" }),
    password: "x",
  });
  assert.equal(other.status, 403);
});

test("an account without a password can't be opened with one", async () => {
  await send("/google", { credential: login() });
  for (const password of ["no password", "", "undefined"]) {
    const { status } = await send("/signin", {
      email: "ana@gmail.com",
      password,
    });
    assert.equal(status, 401);
  }
});

test("says so if Google sign-in isn't set up", async () => {
  delete process.env.GOOGLE_CLIENT_ID;
  assert.equal((await send("/google", { credential: login() })).status, 503);
});
