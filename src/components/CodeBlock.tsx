import { ReactNode } from "react";

export function CodeBlock({
  children,
  language,
  filename,
}: {
  children: ReactNode;
  language?: string;
  filename?: string;
}) {
  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-ink/10 bg-ink/95 text-sm text-white/90 shadow-[0_1px_0_rgba(15,15,24,0.05)]">
      {(filename || language) && (
        <figcaption className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] uppercase tracking-wider text-white/50">
          <span>{filename ?? language}</span>
          {language && filename ? <span>{language}</span> : null}
        </figcaption>
      )}
      <pre className="overflow-x-auto px-4 py-4 font-mono leading-relaxed whitespace-pre">
        {children}
      </pre>
    </figure>
  );
}
