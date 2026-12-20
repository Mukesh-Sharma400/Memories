import express from "express";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getPhoto,
  getPost,
  getPosts,
  getRelated,
  getTags,
  likePost,
  unlikePost,
  updatePost,
} from "../controllers/posts.js";
import { readUser, requireUser } from "../middleware/auth.js";
import { writeLimit } from "../middleware/limits.js";

const router = express.Router();
const write = [requireUser, writeLimit];
// A photo of 5 MB takes a third more as text.
const withPhoto = express.json({ limit: "7mb" });

router.use(readUser);

router.get("/", getPosts);
router.get("/tags", getTags);
router.get("/:id", getPost);
router.get("/:id/photo", getPhoto);
router.get("/:id/related", getRelated);

router.post("/", write, withPhoto, createPost);
router.patch("/:id", write, withPhoto, updatePost);
router.delete("/:id", write, deletePost);
router.put("/:id/like", write, likePost);
router.delete("/:id/like", write, unlikePost);
router.post("/:id/comments", write, express.json(), addComment);
router.delete("/:id/comments/:commentId", write, deleteComment);

export default router;
