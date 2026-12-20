import { Link } from "react-router-dom";
import MemoryList from "../components/MemoryList";
import { useTitle } from "../hooks";

const Liked = () => {
  useTitle("Liked");
  return (
    <>
      <div className="page-head">
        <h1>Memories you like</h1>
      </div>
      <MemoryList
        filter={{ liked: 1 }}
        empty={
          <>
            <p>Memories you like are kept here.</p>
            <Link to="/" className="button">
              See all memories
            </Link>
          </>
        }
      />
    </>
  );
};

export default Liked;
