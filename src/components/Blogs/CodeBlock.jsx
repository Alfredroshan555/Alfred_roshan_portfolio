export const CodeBlock = ({ label, code }) => (
  <div className="code-block">
    <p className="code-label">{label}</p>
    {/* Focusable so keyboard users can scroll long lines. */}
    <pre tabIndex={0} aria-label={label}>
      <code>{code}</code>
    </pre>
  </div>
);
