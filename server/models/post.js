import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, default: "" },
    name: String,
    creator: String,
    place: String,
    // When the memory happened, as "2022-12-31"
    takenOn: String,
    tags: [String],
    // The photo as a data URL
    selectedFile: String,
    likes: [String],
    // { _id, userId, name, text, createdAt }, or "Name: text" in older posts
    comments: [mongoose.Schema.Types.Mixed],
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
