export const API_URL =
  import.meta.env.VITE_API_URL || "https://memories-backend-std2.onrender.com";

const SESSION_KEY = "memories-session";

// The earlier version kept its login here.
localStorage.removeItem("Profile");

export const loadSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

export const saveSession = (session) => {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
};

/* Sends a request, and throws an error that can be shown if it fails */
export const request = async (path, { method = "GET", body, signal } = {}) => {
  const token = loadSession()?.token;
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      signal,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Can't reach the server. Check your connection.");
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message ?? "Something went wrong.");
    error.status = response.status;
    throw error;
  }
  return data;
};

/* A query string without the empty values */
export const toQuery = (params) => {
  const filled = Object.entries(params).filter(([, value]) => value);
  return filled.length ? `?${new URLSearchParams(filled)}` : "";
};
