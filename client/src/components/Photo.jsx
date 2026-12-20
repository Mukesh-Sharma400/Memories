import { ImageOff } from "lucide-react";
import { useState } from "react";
import { API_URL } from "../api";

const Photo = ({ src, alt, ...props }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || src === failedSrc) {
    return (
      <div className="photo no-photo">
        <ImageOff size={32} aria-hidden="true" />
        No photo
      </div>
    );
  }
  return (
    <img
      className="photo"
      src={API_URL + src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
};

export default Photo;
