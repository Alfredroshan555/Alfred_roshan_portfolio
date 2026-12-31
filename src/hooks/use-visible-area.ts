import { useEffect, type RefObject } from "react";

/**
 * Keeps `--view-top` and `--view-height` on an element equal to the part of the
 * page that can be seen. A phone's keyboard covers the page without resizing it,
 * so CSS alone cannot tell that it is open.
 */
export function useVisibleArea(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;

    const update = () => {
      if (view.scale > 1.01) return; // zoomed in by hand, which is not a keyboard
      ref.current?.style.setProperty("--view-top", `${view.offsetTop}px`);
      ref.current?.style.setProperty("--view-height", `${view.height}px`);
    };

    update();
    view.addEventListener("resize", update);
    view.addEventListener("scroll", update);
    return () => {
      view.removeEventListener("resize", update);
      view.removeEventListener("scroll", update);
    };
  }, [ref]);
}
