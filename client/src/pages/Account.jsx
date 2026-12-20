import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { request } from "../api";
import ConnectGoogle from "../components/ConnectGoogle";
import GoogleButton from "../components/GoogleButton";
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
  // Set when the Google email already has an account with a password.
  const [credential, setCredential] = useState(null);
  const google = useMutation({
    mutationFn: (credential) =>
      request("/user/google", { method: "POST", body: { credential } }),
    onSuccess: logIn,
    onError: (error, credential) => {
      if (error.status === 409) setCredential(credential);
    },
  });
  const heading = isNew ? "Create your account" : "Log in";
  useTitle(heading);

  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  if (credential) {
    return (
      <ConnectGoogle
        credential={credential}
        onCancel={() => {
          google.reset();
          setCredential(null);
        }}
      />
    );
  }

  const error = submit.error ?? google.error;
  const isPending = submit.isPending || google.isPending;

  return (
    <form
      className="account fields"
      onSubmit={(event) => {
        event.preventDefault();
        google.reset();
        submit.mutate(Object.fromEntries(new FormData(event.target)));
      }}
    >
      <h1>{heading}</h1>
      {state?.hasExpired && <p>You were logged out. Log in to go on.</p>}
      <GoogleButton
        isNew={isNew}
        onCredential={(credential) => {
          submit.reset();
          google.mutate(credential);
        }}
      />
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
      {error && (
        <p className="error" role="alert">
          {error.message}
        </p>
      )}
      <button className="button" disabled={isPending}>
        {isPending ? "One moment…" : isNew ? "Sign up" : "Log in"}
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
