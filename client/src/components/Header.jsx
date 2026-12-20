import { Moon, Plus, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { toQuery } from "../api";
import { useSession } from "../session";
import { useTheme } from "../theme";
import Logo from "./Logo";
import UserMenu from "./UserMenu";

const SearchBox = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = (pathname === "/" && params.get("q")) || "";
  const [text, setText] = useState(current);

  useEffect(() => setText(current), [current]);

  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        navigate(`/${toQuery({ q: text.trim() })}`);
      }}
    >
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        aria-label="Search memories"
        placeholder="Search places, people and stories"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
};

const Header = () => {
  const { user } = useSession();
  const [theme, toggleTheme] = useTheme();
  const themeLabel = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;

  return (
    <header className="header">
      <Link to="/" className="brand">
        <Logo />
        Memories
      </Link>
      <SearchBox />
      <div className="header-actions">
        <button
          type="button"
          className="icon-button"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={toggleTheme}
        >
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {user ? (
          <>
            <Link to="/posts/new" className="button" aria-label="Add a memory">
              <Plus size={18} aria-hidden="true" />
              <span className="wide-only">Add a memory</span>
            </Link>
            <UserMenu />
          </>
        ) : (
          <>
            <Link to="/login" className="button quiet">
              Log in
            </Link>
            <Link to="/register" className="button wide-only">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
