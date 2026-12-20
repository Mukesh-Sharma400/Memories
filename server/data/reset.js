// Deletes every account and memory in the database, then adds the sample
// members and memories in data/sample.js. It only shows what it would delete
// unless you add --yes.
//
//   npm run reset            shows what would be deleted
//   npm run reset -- --yes   deletes it and adds the sample data
//
// The sample members get long random passwords that are never shown, so
// nobody can log in as them and change their memories.
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Post from "../models/post.js";
import User from "../models/user.js";
import { posts, users } from "./sample.js";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY);

const photo = async (file) => {
  const bytes = await readFile(new URL(`photos/${file}`, import.meta.url));
  return `data:image/webp;base64,${bytes.toString("base64")}`;
};

if (!process.env.CONNECTION_URL) {
  console.error("Set CONNECTION_URL in server/.env first");
  process.exit(1);
}
await mongoose.connect(process.env.CONNECTION_URL);
const { host, name } = mongoose.connection;
console.log(`Database "${name}" on ${host}`);
console.log(
  `Now: ${await User.countDocuments()} members, ${await Post.countDocuments()} memories`
);

if (!process.argv.includes("--yes")) {
  console.log(
    `\nWould delete all of them and add ${users.length} sample members and ${posts.length} memories.`
  );
  console.log("Nothing was changed. Add --yes to do it.");
} else {
  await Post.deleteMany({});
  await User.deleteMany({});
  const saved = [];
  for (const user of users) {
    const password = await bcrypt.hash(randomBytes(24).toString("hex"), 12);
    saved.push(await User.create({ ...user, password }));
  }
  const ids = saved.map((user) => user.id);

  for (const {
    author,
    photo: file,
    likes,
    comments,
    days,
    ...fields
  } of posts) {
    const createdAt = daysAgo(days);
    await Post.create({
      ...fields,
      name: users[author].name,
      creator: ids[author],
      selectedFile: await photo(file),
      likes: likes.map((i) => ids[i]),
      // Newest first, as the site adds them
      comments: comments.toReversed().map(([i, text, ago]) => ({
        _id: new mongoose.Types.ObjectId(),
        userId: ids[i],
        name: users[i].name,
        text,
        createdAt: daysAgo(ago),
      })),
      createdAt,
      updatedAt: createdAt,
    });
  }
  console.log(
    `\nDone: ${await User.countDocuments()} members, ${await Post.countDocuments()} memories`
  );
}
await mongoose.disconnect();
