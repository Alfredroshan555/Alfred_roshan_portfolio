export function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <p className="border-b border-line px-5 py-2.5 text-13">{label}</p>
      {/* Focusable so keyboard users can scroll long lines. */}
      <pre
        tabIndex={0}
        aria-label={label}
        className="overflow-x-auto p-5 leading-[1.65] focus-visible:rounded-b-lg focus-visible:-outline-offset-2"
      >
        <code className="text-[13.5px]">{code}</code>
      </pre>
    </div>
  );
}
