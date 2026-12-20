import { Link } from "react-router-dom";
import { toQuery } from "../api";
import { useTags } from "../hooks";
import { useSession } from "../session";
import Logo from "./Logo";

const TAG_COUNT = 6;

// Links to another list on the same page would leave the window at the bottom.
const showTop = ({ target }) => {
  if (target.closest("a")) window.scrollTo(0, 0);
};

const Footer = () => {
  const { user } = useSession();
  const { data: tags = [] } = useTags();

  return (
    <footer className="footer">
      <div className="footer-columns" onClick={showTop}>
        <div className="footer-about">
          <Link to="/" className="brand">
            <Logo />
            Memories
          </Link>
          <p>Photos of places, with the stories behind them.</p>
        </div>
        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore">Explore</h2>
          <Link to="/">Newest memories</Link>
          <Link to="/?sort=liked">Most liked</Link>
          <Link to="/posts/new">Add a memory</Link>
        </nav>
        <nav aria-labelledby="footer-account">
          <h2 id="footer-account">Your account</h2>
          {user ? (
            <>
              <Link to={`/people/${user.id}`}>My memories</Link>
              <Link to="/liked">Liked</Link>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
        </nav>
        {tags.length > 0 && (
          <nav className="footer-tags" aria-labelledby="footer-tags">
            <h2 id="footer-tags">Popular tags</h2>
            <div className="tags">
              {tags.slice(0, TAG_COUNT).map(({ tag }) => (
                <Link key={tag} className="tag" to={`/${toQuery({ tag })}`}>
                  {tag}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
      <div className="footer-end">
        <span>
          Made by <a href="https://mukesh-sharma.vercel.app/">Mukesh Sharma</a>
        </span>
        <a href="https://github.com/Mukesh-Sharma400/Memories">
          Source code on GitHub
        </a>
      </div>
    </footer>
  );
};

export default Footer;
