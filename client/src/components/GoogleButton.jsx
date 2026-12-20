import { useEffect, useEffectEvent, useRef, useState } from "react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const MAX_WIDTH = 400;
const HINT_DELAY = 2500;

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
  const [needsHint, setNeedsHint] = useState(false);
  const receive = useEffectEvent(({ credential }) => onCredential(credential));

  useEffect(() => {
    if (!CLIENT_ID) return;
    let isCurrent = true;
    let timer;
    // Google doesn't say when its window is blocked, but then this page keeps
    // the focus.
    const watchForBlock = () => {
      setNeedsHint(false);
      clearTimeout(timer);
      timer = setTimeout(() => setNeedsHint(document.hasFocus()), HINT_DELAY);
    };
    loadGoogle()
      .then((google) => {
        if (!isCurrent) return;
        google.initialize({
          client_id: CLIENT_ID,
          callback: (response) => {
            if (!isCurrent) return;
            clearTimeout(timer);
            setNeedsHint(false);
            receive(response);
          },
          // The browser's own box, where there is one, isn't a pop-up window.
          use_fedcm_for_button: true,
        });
        box.current.replaceChildren();
        google.renderButton(box.current, {
          text: isNew ? "signup_with" : "signin_with",
          size: "large",
          click_listener: watchForBlock,
          width: Math.min(box.current.clientWidth, MAX_WIDTH),
        });
      })
      .catch(() => isCurrent && setHasFailed(true));
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [isNew]);

  if (!CLIENT_ID || hasFailed) return null;

  return (
    <div className="google">
      <div className="google-button" ref={box} />
      {needsHint && (
        <p className="muted" role="status">
          Nothing opened? Allow pop-ups for this site, or turn off your ad
          blocker here, and try again.
        </p>
      )}
      <span className="or">or</span>
    </div>
  );
};

export default GoogleButton;
