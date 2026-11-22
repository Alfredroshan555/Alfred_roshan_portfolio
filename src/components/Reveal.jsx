import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "./Motion";

// Fades children up once as they scroll into view.
const Reveal = ({ as = "div", delay = 0, y = 24, children, ...rest }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
