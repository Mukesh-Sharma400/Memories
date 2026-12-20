import mongoose from "mongoose";
import { HttpError } from "../middleware/errors.js";
import Post from "../models/post.js";
import User from "../models/user.js";
import { readDay, readId, readTags, readText } from "../services/input.js";
import { decodePhoto, readPhoto } from "../services/photo.js";
import {
  findPost,
  findPosts,
  findRelated,
  findTags,
} from "../services/posts.js";

const PAGE_SIZE = 12;

const requirePost = (post) => {
  if (!post) throw new HttpError(404, "Memory not found.");
  return post;
};

const requireAuthor = async (req) => {
  const _id = readId(req.params.id);
  const { creator } = requirePost(await Post.findById(_id, "creator").lean());
  if (creator !== req.userId) {
    throw new HttpError(403, "Only its author can change this memory.");
  }
  return _id;
};

/* The name of the logged-in user */
const readName = async (req) => {
  const user = await User.findById(req.userId, "name").lean();
  if (!user) throw new HttpError(401, "Log in to do this.");
  return user.name;
};

const readFields = (body = {}) => ({
  title: readText(body.title, "The title", { min: 1, max: 120 }),
  message: readText(body.message, "The story", { max: 5000 }),
  place: readText(body.place, "The place", { max: 80 }),
  takenOn: readDay(body.takenOn),
  tags: readTags(body.tags),
});

const readFilter = ({ q, tag, author, liked }, userId) => {
  const filter = {};
  if (typeof q === "string" && q.trim()) {
    const text = q
      .trim()
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = { $regex: text, $options: "i" };
    filter.$or = ["title", "message", "name", "place", "tags"].map((field) => ({
      [field]: match,
    }));
  }
  if (typeof tag === "string") filter.tags = tag;
  if (typeof author === "string") filter.creator = author;
  if (liked) {
    if (!userId) throw new HttpError(401, "Log in to do this.");
    filter.likes = userId;
  }
  return filter;
};

export const getPosts = async (req, res) => {
  const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 1e6);
  const { posts, total } = await findPosts(readFilter(req.query, req.userId), {
    viewerId: req.userId,
    sort: req.query.sort,
    page,
    pageSize: PAGE_SIZE,
  });
  res.json({ posts, total, page, pageCount: Math.ceil(total / PAGE_SIZE) });
};

export const getPost = async (req, res) => {
  res.json(requirePost(await findPost(readId(req.params.id), req.userId)));
};

export const getRelated = async (req, res) => {
  const post = requirePost(
    await Post.findById(readId(req.params.id), "tags").lean()
  );
  res.json(await findRelated({ tags: [], ...post }, req.userId, 4));
};

export const getTags = async (req, res) => {
  res.json(await findTags(12));
};

export const getPhoto = async (req, res) => {
  const { selectedFile = "" } = requirePost(
    await Post.findById(readId(req.params.id), "selectedFile").lean()
  );
  if (/^https:\/\//.test(selectedFile)) return res.redirect(selectedFile);

  const photo = decodePhoto(selectedFile);
  if (!photo) throw new HttpError(404, "Photo not found.");
  res
    .set({
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    })
    .send(photo.bytes);
};

export const createPost = async (req, res) => {
  const post = await Post.create({
    ...readFields(req.body),
    selectedFile: readPhoto(req.body.photo),
    name: await readName(req),
    creator: req.userId,
  });
  res.status(201).json(await findPost(post.id, req.userId));
};

export const updatePost = async (req, res) => {
  const _id = await requireAuthor(req);
  const changes = readFields(req.body);
  // Without a photo in the request, the old one is kept.
  if ("photo" in req.body) changes.selectedFile = readPhoto(req.body.photo);
  await Post.updateOne({ _id }, { $set: changes });
  res.json(requirePost(await findPost(_id, req.userId)));
};

export const deletePost = async (req, res) => {
  await Post.deleteOne({ _id: await requireAuthor(req) });
  res.sendStatus(204);
};

// Likes and comments leave updatedAt alone, since that is the photo's version.
const update = async (req, change) => {
  const _id = readId(req.params.id);
  const { matchedCount } = await Post.updateOne({ _id }, change, {
    timestamps: false,
  });
  requirePost(matchedCount);
};

export const likePost = async (req, res) => {
  await update(req, { $addToSet: { likes: req.userId } });
  res.sendStatus(204);
};

export const unlikePost = async (req, res) => {
  await update(req, { $pull: { likes: req.userId } });
  res.sendStatus(204);
};

export const addComment = async (req, res) => {
  const comment = {
    _id: new mongoose.Types.ObjectId(),
    userId: req.userId,
    name: await readName(req),
    text: readText(req.body?.text, "The comment", { min: 1, max: 1000 }),
    createdAt: new Date(),
  };
  // Newest first, like in older posts.
  await update(req, {
    $push: { comments: { $each: [comment], $position: 0 } },
  });
  res.status(201).json(comment);
};

/* Comments can be deleted by who wrote them and by the author of the post */
export const deleteComment = async (req, res) => {
  const _id = readId(req.params.id);
  const commentId = new mongoose.Types.ObjectId(readId(req.params.commentId));
  const post = requirePost(await Post.findById(_id, "creator comments").lean());
  const comment = post.comments?.find((item) => commentId.equals(item._id));
  if (!comment) throw new HttpError(404, "Comment not found.");
  if (![comment.userId, post.creator].includes(req.userId)) {
    throw new HttpError(403, "You can't delete this comment.");
  }
  await update(req, { $pull: { comments: { _id: commentId } } });
  res.sendStatus(204);
};
