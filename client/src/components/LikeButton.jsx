import { Heart } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { request } from "../api";
import { plural } from "../format";
import { usePostMutation } from "../hooks";
import { useSession } from "../session";

const LikeButton = ({ post }) => {
  const { user } = useSession();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const like = usePostMutation((isLiked) =>
    request(`/posts/${post._id}/like`, { method: isLiked ? "PUT" : "DELETE" })
  );

  // Shows the new state at once, before the server has answered.
  const isLiked = like.isPending ? like.variables : post.isLiked;
  const count = post.likeCount + (isLiked - post.isLiked);

  const onClick = () => {
    if (!user) navigate("/login", { state: { from: pathname + search } });
    else if (!like.isPending) like.mutate(!isLiked);
  };

  return (
    <button
      type="button"
      className="like"
      aria-pressed={isLiked}
      aria-label={`Like ${post.title}, ${plural(count, "like")}`}
      onClick={onClick}
    >
      <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
      {count}
    </button>
  );
};

export default LikeButton;
