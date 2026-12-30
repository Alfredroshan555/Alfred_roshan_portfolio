import { useEffect } from "react";

const descriptionTag = () => document.querySelector('meta[name="description"]');

// The homepage values, as written in public/index.html.
const defaultTitle = document.title;
const defaultDescription = descriptionTag()?.content ?? "";

// Sets the tab title and meta description. Without arguments, restores the
// homepage values.
const usePageMeta = (title, description) => {
  useEffect(() => {
    document.title = title ? `${title} · Alfred Roshan` : defaultTitle;
    descriptionTag()?.setAttribute(
      "content",
      description || defaultDescription,
    );
  }, [title, description]);
};

export default usePageMeta;
