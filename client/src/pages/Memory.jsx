import { CalendarDays, Link2, MapPin, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { request, toQuery } from "../api";
import Comments from "../components/Comments";
import LikeButton from "../components/LikeButton";
import MemoryCard from "../components/MemoryCard";
import Photo from "../components/Photo";
import Status from "../components/Status";
import { formatDay, timeAgo } from "../format";
import { usePost, usePostMutation, useRelated, useTitle } from "../hooks";
import { useSession } from "../session";

const ShareButton = () => {
  const [label, setLabel] = useState("Copy link");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLabel("Link copied");
    } catch {
      setLabel("Couldn't copy");
    }
    setTimeout(() => setLabel("Copy link"), 2000);
  };
  return (
    <button type="button" className="button quiet" onClick={copy}>
      <Link2 size={18} aria-hidden="true" />
      <span aria-live="polite">{label}</span>
    </button>
  );
};

const DeleteButton = ({ post }) => {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const remove = usePostMutation(
    () => request(`/posts/${post._id}`, { method: "DELETE" }),
    { onSuccess: () => navigate("/", { replace: true }) }
  );

  return (
    <>
      <button
        type="button"
        className="button quiet"
        onClick={() => dialog.current.showModal()}
      >
        <Trash2 size={18} aria-hidden="true" /> Delete
      </button>
      <dialog ref={dialog} aria-labelledby="delete-title">
        <h2 id="delete-title">Delete this memory?</h2>
        <p>Its photo, story and comments can't be brought back.</p>
        {remove.isError && (
          <p className="error" role="alert">
            {remove.error.message}
          </p>
        )}
        <div className="actions">
          <button
            type="button"
            className="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            {remove.isPending ? "Deleting…" : "Delete memory"}
          </button>
          <button
            type="button"
            className="button quiet"
            onClick={() => dialog.current.close()}
          >
            Keep it
          </button>
        </div>
      </dialog>
    </>
  );
};

const Memory = () => {
  const { id } = useParams();
  const { user } = useSession();
  const query = usePost(id);
  const { data: related = [] } = useRelated(id);
  const post = query.data;
  useTitle(post?.title);

  if (!post) return <Status query={query} />;

  return (
    <>
      <article className="memory">
        <div className="memory-photo">
          <Photo src={post.photo} alt={`Photo of ${post.title}`} />
        </div>
        <div className="memory-text">
          <h1>{post.title}</h1>
          <p className="muted">
            Added by{" "}
            {post.creator ? (
              <Link to={`/people/${post.creator}`}>{post.name}</Link>
            ) : (
              post.name
            )}{" "}
            {timeAgo(post.createdAt)}
          </p>
          {(post.place || post.takenOn) && (
            <ul className="facts">
              {post.place && (
                <li>
                  <MapPin size={18} aria-hidden="true" /> {post.place}
                </li>
              )}
              {post.takenOn && (
                <li>
                  <CalendarDays size={18} aria-hidden="true" />{" "}
                  {formatDay(post.takenOn)}
                </li>
              )}
            </ul>
          )}
          <p className="story">{post.message}</p>
          {post.tags.length > 0 && (
            <div className="tags">
              {post.tags.map((tag) => (
                <Link key={tag} className="tag" to={`/${toQuery({ tag })}`}>
                  {tag}
                </Link>
              ))}
            </div>
          )}
          <div className="actions">
            <LikeButton post={post} />
            <ShareButton />
            {user?.id === post.creator && (
              <>
                <Link to={`/posts/${id}/edit`} className="button quiet">
                  <Pencil size={18} aria-hidden="true" /> Edit
                </Link>
                <DeleteButton post={post} />
              </>
            )}
          </div>
          <Comments key={id} post={post} />
        </div>
      </article>
      {related.length > 0 && (
        <section className="related" aria-labelledby="related">
          <h2 id="related">More memories</h2>
          <ul className="line">
            {related.map((item) => (
              <MemoryCard key={item._id} post={item} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default Memory;
