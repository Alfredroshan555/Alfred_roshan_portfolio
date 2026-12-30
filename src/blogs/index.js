// Loads posts from the blog API. Results are kept in memory, so moving between
// pages is instant after the first load.
import { useCallback, useEffect, useState } from "react";

const cache = new Map();

const load = async (query) => {
  const response = await fetch(`/api/posts${query}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Blog API returned ${response.status}`);
  return response.json();
};

// status: "loading" | "ready" | "error". A missing post is ready with no data.
const useBlogApi = (query) => {
  const [state, setState] = useState({ query: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache.has(query)) return;
    let current = true;
    load(query).then(
      (data) => {
        if (data && !query.includes("preview=")) cache.set(query, data);
        if (current) setState({ query, status: "ready", data });
      },
      () => current && setState({ query, status: "error" }),
    );
    return () => {
      current = false;
    };
  }, [query, attempt]);

  const retry = useCallback(() => {
    setState({ query: null });
    setAttempt((n) => n + 1);
  }, []);

  if (cache.has(query))
    return { status: "ready", data: cache.get(query), retry };
  if (state.query !== query) return { status: "loading", retry };
  return { ...state, retry };
};

export const usePosts = () => useBlogApi("");

export const usePost = (slug, preview) => {
  const params = new URLSearchParams({ slug, ...(preview && { preview }) });
  return useBlogApi(`?${params}`);
};

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
