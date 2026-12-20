import { Link, useSearchParams } from "react-router-dom";
import { toQuery } from "../api";
import MemoryList from "../components/MemoryList";
import { useTags, useTitle } from "../hooks";
import { useSession } from "../session";

const Feed = () => {
  const { user } = useSession();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const sort = params.get("sort") ?? "";
  const { data: tags = [] } = useTags();
  const isFiltered = q || tag;

  const title = q
    ? `Results for “${q}”`
    : tag
      ? `Tagged ${tag}`
      : "Everyone's memories";
  useTitle(isFiltered && title);

  // The chosen tag is shown even if it isn't one of the most used.
  const names = tags.map((item) => item.tag);
  if (tag && !names.includes(tag)) names.unshift(tag);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {isFiltered ? (
            <Link to="/">See all memories</Link>
          ) : (
            !user && (
              <p>
                Photos of places, with the stories behind them.{" "}
                <Link to="/register">Sign up</Link> to add yours.
              </p>
            )
          )}
        </div>
        <label className="sort">
          Sort by
          <select
            value={sort}
            onChange={(event) =>
              setParams(toQuery({ q, tag, sort: event.target.value }))
            }
          >
            <option value="">Newest</option>
            <option value="liked">Most liked</option>
          </select>
        </label>
      </div>
      {names.length > 0 && (
        <nav className="tags" aria-label="Tags">
          {names.map((name) => (
            <Link
              key={name}
              className="tag"
              to={`/${toQuery({ q, sort, tag: name !== tag && name })}`}
              aria-current={name === tag || undefined}
            >
              {name}
            </Link>
          ))}
        </nav>
      )}
      <MemoryList
        filter={{ q, tag, sort }}
        empty={
          isFiltered ? (
            <p>No memories match. Try another word or tag.</p>
          ) : (
            <>
              <p>The line is empty. Hang up the first memory.</p>
              <Link to="/posts/new" className="button">
                Add a memory
              </Link>
            </>
          )
        }
      />
    </>
  );
};

export default Feed;
