import React from "react";

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Soporta **negrita**, *cursiva* y `código`
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-bold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*")) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-black/8 text-[0.9em] font-mono"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function MarkdownBookContent({ content }: { content: string }) {
  const blocks = content
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 font-book leading-[1.82]">
      {blocks.map((block, idx) => {
        // Imagen en Markdown: ![alt](src)
        const imgMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
          const [, alt, src] = imgMatch;
          return (
            <figure key={idx} className="my-8 space-y-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt || "Ilustración del capítulo"}
                loading="lazy"
                className="w-full rounded-2xl border border-current/15 object-cover max-h-[30rem] mx-auto"
              />
              {alt && (
                <figcaption className="text-center text-xs opacity-75 font-sans italic">
                  {alt}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="font-serif text-[1.35em] font-bold leading-snug pt-4"
            >
              {renderInlineFormatting(block.slice(4))}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="font-serif text-[1.6em] font-bold leading-snug pt-6"
            >
              {renderInlineFormatting(block.slice(3))}
            </h2>
          );
        }

        if (block.startsWith("> ")) {
          const quoteText = block
            .split("\n")
            .map((line) => line.replace(/^>\s?/, ""))
            .join(" ");
          return (
            <blockquote
              key={idx}
              className="my-7 border-l-4 border-[#B84F2E] pl-5 py-1 italic text-[1.08em] opacity-95"
            >
              {renderInlineFormatting(quoteText)}
            </blockquote>
          );
        }

        // Lista con viñetas
        const lines = block.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {lines.map((l, li) => (
                <li key={li}>
                  {renderInlineFormatting(l.trim().replace(/^[-*]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }

        // Lista numerada
        if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2">
              {lines.map((l, li) => (
                <li key={li}>
                  {renderInlineFormatting(l.trim().replace(/^\d+\.\s+/, ""))}
                </li>
              ))}
            </ol>
          );
        }

        if (block === "---" || block === "***") {
          return (
            <hr
              key={idx}
              className="my-8 border-0 border-t border-current/15 w-24 mx-auto"
            />
          );
        }

        return (
          <p
            key={idx}
            style={{ textWrap: "pretty" }}
            className="max-w-[62ch]"
          >
            {renderInlineFormatting(block)}
          </p>
        );
      })}
    </div>
  );
}
