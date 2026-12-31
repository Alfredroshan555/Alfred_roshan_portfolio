export interface NavLink {
  /** The homepage section that highlights this link while in view. */
  sectionId: string;
  label: string;
  href: string;
}

export const navLinks: NavLink[] = [
  { sectionId: "workflow", label: "How I work", href: "/#workflow" },
  { sectionId: "experience", label: "Experience", href: "/#experience" },
  { sectionId: "blogs", label: "Blogs", href: "/blogs" },
  { sectionId: "contact", label: "Contact", href: "/#contact" },
];
