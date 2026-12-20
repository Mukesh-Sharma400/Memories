import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { API_URL, request } from "../api";
import Status from "../components/Status";
import { usePost, usePostMutation, useTitle } from "../hooks";
import { readPhoto } from "../photo";
import { useSession } from "../session";

const today = () => new Date().toLocaleDateString("en-CA");

const PhotoField = ({ src, onChange, onRemove }) => {
  const [error, setError] = useState("");
  const [isOver, setIsOver] = useState(false);

  const read = async (file) => {
    if (!file) return;
    setError("");
    try {
      onChange(await readPhoto(file));
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <div className="photo-field">
      <label
        className={isOver ? "drop over" : "drop"}
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          read(event.dataTransfer.files[0]);
        }}
      >
        {src ? (
          <img className="photo" src={src} alt="Your photo" />
        ) : (
          <span className="photo no-photo">
            <ImagePlus size={32} aria-hidden="true" />
            Choose a photo, or drop one here
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          aria-label={src ? "Change the photo" : "Choose a photo"}
          onChange={({ target }) => {
            read(target.files[0]);
            target.value = "";
          }}
        />
      </label>
      {src && (
        <div className="actions">
          <span className="muted">Click the photo to change it.</span>
          <button type="button" className="text-button" onClick={onRemove}>
            Remove photo
          </button>
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

const MemoryForm = ({ post, heading, submitLabel }) => {
  const navigate = useNavigate();
  // The new photo. Undefined keeps the one the memory has.
  const [photo, setPhoto] = useState();
  const save = usePostMutation(
    (body) =>
      request(post ? `/posts/${post._id}` : "/posts", {
        method: post ? "PATCH" : "POST",
        body,
      }),
    { onSuccess: ({ _id }) => navigate(`/posts/${_id}`, { replace: true }) }
  );
  const savedPhoto = post?.photo && API_URL + post.photo;

  const onSubmit = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    save.mutate({ ...form, tags: form.tags.split(","), photo });
  };

  return (
    <form className="memory" onSubmit={onSubmit}>
      <PhotoField
        src={photo ?? savedPhoto}
        onChange={setPhoto}
        onRemove={() => setPhoto("")}
      />
      <div className="fields">
        <h1>{heading}</h1>
        <label>
          Title
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={post?.title}
          />
        </label>
        <label>
          The story
          <textarea
            name="message"
            rows={7}
            maxLength={5000}
            defaultValue={post?.message}
          />
        </label>
        <div className="field-row">
          <label>
            Place
            <input name="place" maxLength={80} defaultValue={post?.place} />
          </label>
          <label>
            Date
            <input
              name="takenOn"
              type="date"
              max={today()}
              defaultValue={post?.takenOn}
            />
          </label>
        </div>
        <label>
          Tags
          <input
            name="tags"
            placeholder="beach, family, 2024"
            defaultValue={post?.tags.join(", ")}
          />
          <span className="muted">Separate them with commas.</span>
        </label>
        {save.isError && (
          <p className="error" role="alert">
            {save.error.message}
          </p>
        )}
        <div className="actions">
          <button className="button" disabled={save.isPending}>
            {save.isPending ? "Saving…" : submitLabel}
          </button>
          <Link to={post ? `/posts/${post._id}` : "/"} className="button quiet">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
};

export const NewMemory = () => {
  useTitle("Add a memory");
  return <MemoryForm heading="Add a memory" submitLabel="Add memory" />;
};

export const EditMemory = () => {
  const { id } = useParams();
  const { user } = useSession();
  const query = usePost(id);
  useTitle("Edit memory");

  if (!query.data) return <Status query={query} />;
  if (query.data.creator !== user.id) {
    return <Navigate to={`/posts/${id}`} replace />;
  }
  return (
    <MemoryForm
      key={id}
      post={query.data}
      heading="Edit memory"
      submitLabel="Save changes"
    />
  );
};
