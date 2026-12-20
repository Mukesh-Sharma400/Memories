import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { usePosts } from "../hooks";
import MemoryCard from "./MemoryCard";
import Status from "./Status";

/* Pages of memories. empty is shown when there are none. */
const MemoryList = ({ filter, empty }) => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const query = usePosts({ ...filter, page: page > 1 && page });
  const previousPage = useRef(page);

  useEffect(() => {
    if (previousPage.current !== page) window.scrollTo(0, 0);
    previousPage.current = page;
  }, [page]);

  if (!query.data) return <Status query={query} />;
  const { posts, pageCount } = query.data;
  if (!posts.length && page === 1) return <div className="status">{empty}</div>;

  const goTo = (next) => {
    const changed = new URLSearchParams(params);
    if (next > 1) changed.set("page", next);
    else changed.delete("page");
    setParams(changed);
  };

  return (
    <>
      <ul className="line" aria-busy={query.isPlaceholderData}>
        {posts.map((post) => (
          <MemoryCard key={post._id} post={post} />
        ))}
      </ul>
      {(pageCount > 1 || page > 1) && (
        <nav className="pages" aria-label="Pages">
          <button
            type="button"
            className="button quiet"
            disabled={page <= 1}
            onClick={() => goTo(Math.min(page - 1, pageCount))}
          >
            Previous
          </button>
          Page {page} of {pageCount}
          <button
            type="button"
            className="button quiet"
            disabled={page >= pageCount}
            onClick={() => goTo(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
};

export default MemoryList;
