import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { request } from "../api";
import { plural, timeAgo } from "../format";
import { usePostMutation } from "../hooks";
import { useSession } from "../session";

const Comment = ({ post, comment }) => {
  const { user } = useSession();
  const remove = usePostMutation(() =>
    request(`/posts/${post._id}/comments/${comment._id}`, { method: "DELETE" })
  );
  // Comments from the earlier version have no id, and can't be deleted.
  const canDelete =
    user && comment._id && [comment.userId, post.creator].includes(user.id);

  return (
    <li className="comment">
      <p>
        <strong>{comment.name}</strong>
        {comment.createdAt && (
          <span className="muted"> {timeAgo(comment.createdAt)}</span>
        )}
      </p>
      <p className="story">{comment.text}</p>
      {canDelete && (
        <button
          type="button"
          className="text-button"
          disabled={remove.isPending}
          onClick={() => remove.mutate()}
        >
          Delete
        </button>
      )}
      {remove.isError && (
        <p className="error" role="alert">
          {remove.error.message}
        </p>
      )}
    </li>
  );
};

const CommentForm = ({ post }) => {
  const [text, setText] = useState("");
  const add = usePostMutation(
    () =>
      request(`/posts/${post._id}/comments`, {
        method: "POST",
        body: { text },
      }),
    { onSuccess: () => setText("") }
  );

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        add.mutate();
      }}
    >
      <label>
        Your comment
        <textarea
          rows={3}
          maxLength={1000}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {add.isError && (
        <p className="error" role="alert">
          {add.error.message}
        </p>
      )}
      <button className="button" disabled={!text.trim() || add.isPending}>
        {add.isPending ? "Adding…" : "Add comment"}
      </button>
    </form>
  );
};

const Comments = ({ post }) => {
  const { user } = useSession();
  const { pathname } = useLocation();

  return (
    <section className="comments" aria-labelledby="comments">
      <h2 id="comments">
        {post.comments.length
          ? plural(post.comments.length, "comment")
          : "No comments yet"}
      </h2>
      {user ? (
        <CommentForm post={post} />
      ) : (
        <p>
          <Link to="/login" state={{ from: pathname }}>
            Log in
          </Link>{" "}
          to write a comment.
        </p>
      )}
      <ul>
        {post.comments.map((comment, i) => (
          <Comment key={comment._id ?? i} post={post} comment={comment} />
        ))}
      </ul>
    </section>
  );
};

export default Comments;
