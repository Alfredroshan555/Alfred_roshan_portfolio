import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import "./App.scss";
import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import ScrollManager from "./components/ScrollManager";
import Home from "./pages/Home";
import BlogsPage from "./pages/BlogsPage";
import NotFound from "./pages/NotFound";

// Loaded on demand: it brings the Markdown renderer with it.
const BlogPost = lazy(() => import("./pages/BlogPost"));

function App() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main>
        <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/blog" element={<Navigate to="/blogs" replace />} />
            <Route path="/blogs/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default App;
