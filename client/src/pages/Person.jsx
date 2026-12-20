import { Link, useParams } from "react-router-dom";
import MemoryList from "../components/MemoryList";
import { usePosts, useTitle } from "../hooks";
import { useSession } from "../session";

const Person = () => {
  const { id } = useParams();
  const { user } = useSession();
  const { data } = usePosts({ author: id });
  const isMe = user?.id === id;
  const name = data?.posts.find((post) => post.creator === id)?.name;
  const title = isMe
    ? "My memories"
    : name
      ? `Memories of ${name}`
      : "Memories";
  useTitle(title);

  return (
    <>
      <div className="page-head">
        <h1>{title}</h1>
      </div>
      <MemoryList
        key={id}
        filter={{ author: id }}
        empty={
          isMe ? (
            <>
              <p>You haven't added any memories yet.</p>
              <Link to="/posts/new" className="button">
                Add a memory
              </Link>
            </>
          ) : (
            <p>There are no memories here.</p>
          )
        }
      />
    </>
  );
};

export default Person;
