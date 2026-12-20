import { useMutation } from "@tanstack/react-query";
import { Link, Navigate, useLocation } from "react-router-dom";
import { request } from "../api";
import { useTitle } from "../hooks";
import { useSession } from "../session";

/* Logs in, or signs up if isNew */
const Account = ({ isNew }) => {
  const { user, logIn } = useSession();
  const { state } = useLocation();
  const submit = useMutation({
    mutationFn: (body) =>
      request(isNew ? "/user/signup" : "/user/signin", {
        method: "POST",
        body,
      }),
    onSuccess: logIn,
  });
  const heading = isNew ? "Create your account" : "Log in";
  useTitle(heading);

  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  return (
    <form
      className="account fields"
      onSubmit={(event) => {
        event.preventDefault();
        submit.mutate(Object.fromEntries(new FormData(event.target)));
      }}
    >
      <h1>{heading}</h1>
      {state?.hasExpired && <p>You were logged out. Log in to go on.</p>}
      {isNew && (
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={60} />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
        />
        {isNew && <span className="muted">At least 8 characters.</span>}
      </label>
      {submit.isError && (
        <p className="error" role="alert">
          {submit.error.message}
        </p>
      )}
      <button className="button" disabled={submit.isPending}>
        {submit.isPending ? "One moment…" : isNew ? "Sign up" : "Log in"}
      </button>
      <p>
        {isNew ? "Already have an account? " : "New here? "}
        <Link to={isNew ? "/login" : "/register"} state={state}>
          {isNew ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
};

export default Account;
