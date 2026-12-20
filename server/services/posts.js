import Post from "../models/post.js";

const list = (field) => ({ $ifNull: [field, []] });

/* What is sent of a post: everything but its photo and who liked it */
const summary = (viewerId) => ({
  title: 1,
  message: 1,
  name: 1,
  creator: 1,
  place: 1,
  takenOn: 1,
  tags: list("$tags"),
  createdAt: 1,
  updatedAt: 1,
  hasPhoto: { $gt: ["$selectedFile", ""] },
  likeCount: { $size: list("$likes") },
  commentCount: { $size: list("$comments") },
  isLiked: { $in: [viewerId ?? null, list("$likes")] },
});

const toPost = ({ hasPhoto, updatedAt, comments, ...post }) => ({
  ...post,
  // The version makes browsers load the photo again after an edit.
  photo: hasPhoto
    ? `/posts/${post._id}/photo?v=${updatedAt?.getTime() ?? 0}`
    : null,
  ...(comments && { comments: comments.map(toComment) }),
});

const toComment = (comment) => {
  if (typeof comment !== "string") return comment;
  const [name, ...text] = comment.split(": ");
  return { name, text: text.join(": ") };
};

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  liked: { likeCount: -1, createdAt: -1, _id: -1 },
};

export const findPosts = async (filter, { viewerId, sort, page, pageSize }) => {
  const [posts, total] = await Promise.all([
    Post.aggregate([
      { $match: filter },
      { $project: summary(viewerId) },
      { $sort: SORTS[sort] ?? SORTS.newest },
      { $skip: (page - 1) * pageSize },
      { $limit: pageSize },
    ]),
    Post.countDocuments(filter),
  ]);
  return { posts: posts.map(toPost), total };
};

export const findPost = async (id, viewerId) => {
  const [post] = await Post.aggregate([
    { $match: { _id: Post.castObject({ _id: id })._id } },
    { $project: { ...summary(viewerId), comments: list("$comments") } },
  ]);
  return post && toPost(post);
};

/* Other posts, those that share the most tags first */
export const findRelated = async (post, viewerId, count) => {
  const posts = await Post.aggregate([
    { $match: { _id: { $ne: post._id } } },
    {
      $project: {
        ...summary(viewerId),
        shared: { $size: { $setIntersection: [list("$tags"), post.tags] } },
      },
    },
    { $sort: { shared: -1, ...SORTS.newest } },
    { $limit: count },
    { $unset: "shared" },
  ]);
  return posts.map(toPost);
};

/* The most used tags, as [{ tag, count }] */
export const findTags = (count) =>
  Post.aggregate([
    { $project: { tags: 1 } },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: count },
    { $project: { _id: 0, tag: "$_id", count: 1 } },
  ]);
