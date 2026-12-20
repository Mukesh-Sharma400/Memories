import { useMutation } from "@tanstack/react-query";
import { request } from "../api";
import { useTitle } from "../hooks";
import { useSession } from "../session";

/* Asks for the password of an account before Google can log in to it */
const ConnectGoogle = ({ credential, onCancel }) => {
  const { logIn } = useSession();
  const connect = useMutation({
    mutationFn: (password) =>
      request("/user/google", {
        method: "POST",
        body: { credential, password },
      }),
    onSuccess: logIn,
  });
  useTitle("Connect Google");

  return (
    <form
      className="account fields"
      onSubmit={(event) => {
        event.preventDefault();
        connect.mutate(new FormData(event.target).get("password"));
      }}
    >
      <h1>Connect Google</h1>
      <p>
        You already have an account with this email. Enter its password once,
        and you can log in with Google from then on.
      </p>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
        />
      </label>
      {connect.isError && (
        <p className="error" role="alert">
          {connect.error.message}
        </p>
      )}
      <button className="button" disabled={connect.isPending}>
        {connect.isPending ? "One moment…" : "Connect and log in"}
      </button>
      <button className="button quiet" type="button" onClick={onCancel}>
        Go back
      </button>
    </form>
  );
};

export default ConnectGoogle;
