import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDay, plural, timeAgo } from "../format";
import LikeButton from "./LikeButton";
import Photo from "./Photo";

/* A print, pegged to the line that runs along its row */
const MemoryCard = ({ post }) => (
  <li className="slot">
    <article className="print">
      <Photo src={post.photo} alt="" loading="lazy" />
      <h2>
        <Link to={`/posts/${post._id}`}>{post.title}</Link>
      </h2>
      <p className="muted">
        {post.name},{" "}
        {post.takenOn ? formatDay(post.takenOn) : timeAgo(post.createdAt)}
      </p>
      <div className="print-actions">
        <LikeButton post={post} />
        <span
          className="comment-count"
          aria-label={plural(post.commentCount, "comment")}
        >
          <MessageCircle size={18} aria-hidden="true" />
          {post.commentCount}
        </span>
      </div>
    </article>
  </li>
);

export default MemoryCard;
