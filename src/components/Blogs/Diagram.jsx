// Draws a diagram from data: labelled boxes and the lines between them. The
// format is checked by the blog API (server/schema.mjs). Inline SVG, so it
// follows the light/dark theme. Pass `decorative` where the text beside it
// already says the same thing.
import { useId } from "react";
import "./diagram.scss";

const Diagram = ({ alt, boxes = [], lines = [], decorative }) => {
  const arrow = `arrow-${useId().replace(/\W/g, "")}`;
  return (
    <svg
      className="diagram"
      viewBox="0 0 640 360"
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": alt })}
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path className="diagram-tip" d="M0 0 10 5 0 10z" />
        </marker>
      </defs>
      {lines.map((line, i) => (
        <path
          key={i}
          className="diagram-line"
          d={line.d}
          markerEnd={line.arrow === false ? undefined : `url(#${arrow})`}
        />
      ))}
      {boxes.map(({ label, x, y, w, h, style = "box" }, i) => (
        <g key={i} className={`diagram-box is-${style}`}>
          {(style === "box" || style === "strong") && (
            <rect x={x} y={y} width={w} height={h} rx="12" />
          )}
          <text x={x + w / 2} y={y + h / 2}>
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
};

export default Diagram;
