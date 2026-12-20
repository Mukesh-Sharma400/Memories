import { Heart, Images, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../session";

const UserMenu = () => {
  const { user, logOut } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => setIsOpen(false), [location]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = ({ target }) => {
      if (!ref.current.contains(target)) setIsOpen(false);
    };
    const onKeyDown = ({ key }) => {
      if (key !== "Escape") return;
      setIsOpen(false);
      ref.current.querySelector("button").focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="menu" ref={ref}>
      <button
        type="button"
        className="avatar"
        aria-label={`Menu of ${user.name}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {user.name[0].toUpperCase()}
      </button>
      {isOpen && (
        <div className="menu-list">
          <p>{user.name}</p>
          <Link to={`/people/${user.id}`}>
            <Images size={18} aria-hidden="true" /> My memories
          </Link>
          <Link to="/liked">
            <Heart size={18} aria-hidden="true" /> Liked
          </Link>
          <button
            type="button"
            onClick={() => {
              navigate("/");
              logOut();
            }}
          >
            <LogOut size={18} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
