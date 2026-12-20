import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { request, toQuery } from "./api";
import { useSession } from "./session";

export const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | Memories` : "Memories";
  }, [title]);
};

/* A page of memories. params: { q, tag, author, liked, sort, page } */
export const usePosts = (params) => {
  const path = `/posts${toQuery(params)}`;
  return useQuery({
    queryKey: ["posts", path],
    queryFn: ({ signal }) => request(path, { signal }),
    placeholderData: keepPreviousData,
  });
};

export const usePost = (id) =>
  useQuery({
    queryKey: ["posts", id],
    queryFn: ({ signal }) => request(`/posts/${id}`, { signal }),
  });

export const useRelated = (id) =>
  useQuery({
    queryKey: ["posts", id, "related"],
    queryFn: ({ signal }) => request(`/posts/${id}/related`, { signal }),
  });

export const useTags = () =>
  useQuery({
    queryKey: ["posts", "tags"],
    queryFn: ({ signal }) => request("/posts/tags", { signal }),
  });

/* A change to memories, after which they are loaded again. It stays pending
   until then, so what it shows meanwhile doesn't jump back. */
export const usePostMutation = (mutationFn, options) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { logOut } = useSession();

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["posts"] }),
    onError: ({ status }) => {
      if (status !== 401) return;
      logOut();
      navigate("/login", { state: { hasExpired: true } });
    },
    ...options,
  });
};
