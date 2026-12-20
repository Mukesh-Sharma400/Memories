import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTitle } from "../hooks";

const SLOW_AFTER = 4000;

const Loading = () => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="status" role="status">
      <span className="spinner" />
      <p>
        {isSlow
          ? "The server is waking up. This can take a minute."
          : "Loading…"}
      </p>
    </div>
  );
};

/* What a page shows while its query is loading or after it has failed */
const Status = ({ query }) => {
  if (query.isPending || query.isRefetching) return <Loading />;
  return (
    <div className="status" role="alert">
      <p>{query.error.message}</p>
      {query.error.status === 404 ? (
        <Link to="/" className="button">
          See all memories
        </Link>
      ) : (
        <button
          type="button"
          className="button"
          onClick={() => query.refetch()}
        >
          Try again
        </button>
      )}
    </div>
  );
};

export const NotFound = () => {
  useTitle("Page not found");
  return (
    <div className="status">
      <h1>Page not found</h1>
      <p>The link may be old or mistyped.</p>
      <Link to="/" className="button">
        See all memories
      </Link>
    </div>
  );
};

export default Status;
