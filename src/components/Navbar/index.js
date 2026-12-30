import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";
import { ScrollProgress } from "../Motion";
import "./style.scss";

// `id` is the homepage section that highlights the link while in view.
const links = [
  { id: "workflow", label: "How I work", to: "/#workflow" },
  { id: "experience", label: "Experience", to: "/#experience" },
  { id: "blogs", label: "Blogs", to: "/blogs" },
  { id: "contact", label: "Contact", to: "/#contact" },
];

const getInitialTheme = () =>
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";

const Navbar = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("");
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0c0c0d" : "#fafaf9");
    window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    // Briefly animate colours only while switching.
    const root = document.documentElement;
    root.classList.add("theme-switching");
    setTheme(next);
    setTimeout(() => root.classList.remove("theme-switching"), 300);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
  };

  // Shadow once the page scrolls; hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view, or Blogs on the blog pages.
  useEffect(() => {
    setHidden(false);
    setActive(/^\/blogs(\/|$)/.test(pathname) ? "blogs" : "");
    if (pathname !== "/") return;
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  const close = () => setOpen(false);

  return (
    <>
      <ScrollProgress />
      <header
        className={`site-header ${scrolled ? "scrolled" : ""} ${
          hidden && !open ? "hidden" : ""
        }`}
      >
        <div className="container header-inner">
          <Link to="/" className="wordmark" onClick={close}>
            <span className="mark" aria-hidden="true">
              AR
            </span>
            alfredroshan
          </Link>

          <nav className={`nav ${open ? "open" : ""}`} aria-label="Primary">
            {links.map((l) => (
              <Link
                key={l.id}
                to={l.to}
                onClick={close}
                className={active === l.id ? "active" : ""}
                aria-current={active === l.id ? "true" : undefined}
              >
                {active === l.id && (
                  <motion.span
                    className="nav-indicator"
                    layoutId="nav-indicator"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="nav-label">{l.label}</span>
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              className="icon-btn theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <FiSun /> : <FiMoon />}
            </button>
            <Link to="/#contact" className="btn btn-primary btn-sm cta">
              Let's talk
            </Link>
            <button
              className="icon-btn menu-btn"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
