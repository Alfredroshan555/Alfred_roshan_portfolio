// Turns a post's Markdown into the site's own components. Raw HTML is ignored.
// Besides normal Markdown it understands three fenced blocks: definitions,
// steps and diagram (described in server/writing-guide.mjs).
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./CodeBlock";
import Diagram from "./Diagram";

// "Term: text" lines to [term, text] pairs.
const pairs = (source) =>
  source
    .split("\n")
    .filter((line) => line.includes(": "))
    .map((line) => {
      const at = line.indexOf(": ");
      return [line.slice(0, at).trim(), line.slice(at + 2).trim()];
    });

const Definitions = ({ source }) => (
  <dl className="definitions">
    {pairs(source).map(([term, meaning]) => (
      <div key={term}>
        <dt>{term}</dt>
        <dd>{meaning}</dd>
      </div>
    ))}
  </dl>
);

const Steps = ({ source }) => {
  const steps = pairs(source);
  return (
    <ol className="trace">
      {steps.map(([kind, text], i) => {
        const code = /^`(.+)`$/.exec(text);
        return (
          <li key={i} className={i === steps.length - 1 ? "is-answer" : ""}>
            <span className="trace-kind">{kind}</span>
            {code ? <code>{code[1]}</code> : <span>{text}</span>}
          </li>
        );
      })}
    </ol>
  );
};

const DiagramFigure = ({ source }) => {
  let diagram;
  try {
    diagram = JSON.parse(source);
  } catch {
    return null;
  }
  return (
    <figure>
      <Diagram {...diagram} />
      <figcaption>{diagram.caption}</figcaption>
    </figure>
  );
};

const blocks = {
  definitions: Definitions,
  steps: Steps,
  diagram: DiagramFigure,
};

const Fence = ({ node }) => {
  const code = node.children[0];
  const source = (code.children[0]?.value ?? "").replace(/\n$/, "");
  const language = (code.properties.className?.[0] ?? "").replace(
    "language-",
    "",
  );
  const Block = Object.hasOwn(blocks, language) ? blocks[language] : null;
  if (Block) return <Block source={source} />;
  return (
    <CodeBlock label={code.data?.meta || language || "Code"} code={source} />
  );
};

const components = {
  pre: Fence,
  // The page title is the only h1.
  h1: ({ children }) => <h2>{children}</h2>,
  a: ({ href, children }) =>
    /^https?:/.test(href) ? (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ) : (
      <a href={href}>{children}</a>
    ),
  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),
};

const Markdown = ({ children }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
    {children}
  </ReactMarkdown>
);

export default Markdown;
