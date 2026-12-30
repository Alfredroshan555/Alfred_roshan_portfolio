import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// The router doesn't scroll on its own: go to the linked section when the URL
// has a hash, or to the top of a newly opened page. Back and forward are left
// to the browser, which restores the previous position.
const ScrollManager = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef(null);

  useEffect(() => {
    const samePage = lastPath.current === location.pathname;
    lastPath.current = location.pathname;
    // "auto" follows the smooth scrolling set in CSS.
    const behavior = samePage ? "auto" : "instant";

    if (location.hash) {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior });
    } else if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior });
    }
  }, [location, navigationType]);

  return null;
};

export default ScrollManager;
