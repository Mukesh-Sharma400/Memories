import { useEffect, useEffectEvent, useRef, useState } from "react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const MAX_WIDTH = 400;

let script;
/* Loads Google's sign-in code, the first time it's needed */
const loadGoogle = () => {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.onload = () => resolve(window.google.accounts.id);
    tag.onerror = () => {
      tag.remove();
      script = undefined;
      reject(new Error("Google sign-in didn't load"));
    };
    document.head.append(tag);
  });
  return script;
};

/* Google's own button. Shows nothing if it isn't set up or can't load. */
const GoogleButton = ({ isNew, onCredential }) => {
  const box = useRef(null);
  const [hasFailed, setHasFailed] = useState(false);
  const receive = useEffectEvent(({ credential }) => onCredential(credential));

  useEffect(() => {
    if (!CLIENT_ID) return;
    let isCurrent = true;
    loadGoogle()
      .then((google) => {
        if (!isCurrent) return;
        google.initialize({
          client_id: CLIENT_ID,
          callback: (response) => isCurrent && receive(response),
        });
        box.current.replaceChildren();
        google.renderButton(box.current, {
          text: isNew ? "signup_with" : "signin_with",
          size: "large",
          width: Math.min(box.current.clientWidth, MAX_WIDTH),
        });
      })
      .catch(() => isCurrent && setHasFailed(true));
    return () => {
      isCurrent = false;
    };
  }, [isNew]);

  if (!CLIENT_ID || hasFailed) return null;

  return (
    <div className="google">
      <div className="google-button" ref={box} />
      <span className="or">or</span>
    </div>
  );
};

export default GoogleButton;
